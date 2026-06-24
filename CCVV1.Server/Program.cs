
using Azure.Identity;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Azure;
using Microsoft.Identity.Web;
using Serilog;

namespace CCVV1.Server
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            builder.Services.AddApplicationInsightsTelemetry();

            builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddMicrosoftIdentityWebApi(builder.Configuration);
            //.AddMicrosoftIdentityWebApi(options =>
            //{
            //    options.IncludeErrorDetails = true;
            //    options.TokenValidationParameters.NameClaimType = "name";
            //    options.Events = new JwtBearerEvents();

            //    options.Events.OnTokenValidated = context =>
            //    {

            //        string? clientappId = context?.Principal?.Claims
            //            .FirstOrDefault(x => x.Type == "azp" || x.Type == "appid")?.Value;

            //        Log.Information("AUTH: validated");
            //        return Task.CompletedTask;
            //    };

            //    options.Events.OnForbidden = context =>
            //    {
            //        Log.Warning("AUTH: forbidden");
            //        return Task.CompletedTask;
            //    };

            //    options.Events.OnAuthenticationFailed = context =>
            //    {
            //        Log.Warning("AUTH: failed");
            //        return Task.CompletedTask;
            //    };

            //}, options => { builder.Configuration.Bind("AzureAd", options); }, subscribeToJwtBearerMiddlewareDiagnosticsEvents: true);

            builder.Services.AddAuthorizationBuilder()
                .AddPolicy("VideoViewers", policy =>
                    policy.RequireScope("API.Access").RequireRole("Video.Viewer"));

            // Add services to the container.

            var storageUri = new Uri(builder.Configuration["AzureStorage:BlobUri"]
                ?? throw new InvalidOperationException("Storage URI is missing."));

            builder.Services.AddAzureClients(clientBuilder =>
            {
                clientBuilder.AddBlobServiceClient(storageUri)
                    .WithCredential(new DefaultAzureCredential());
            });

            builder.Services.AddControllers();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();

            var app = builder.Build();

            app.UseDefaultFiles();
            app.MapStaticAssets();

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
            }

            app.UseHttpsRedirection();

            app.UseAuthorization();


            app.MapControllers();

            app.MapFallbackToFile("/index.html");

            app.Run();
        }
    }
}
