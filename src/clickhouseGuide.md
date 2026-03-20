# ClickHouse Self-Hosted Setup Guide

Product analytics for your .NET Core backend + Next.js frontend, running alongside PostgreSQL on OVHCloud.

---
 
## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Server Requirements](#2-server-requirements)
3. [Install ClickHouse on OVHCloud](#3-install-clickhouse-on-ovhcloud)
4. [Configure ClickHouse](#4-configure-clickhouse)
5. [Security Hardening](#5-security-hardening)
6. [Design the Analytics Schema](#6-design-the-analytics-schema)
7. [Materialized Views for Real-Time Aggregation](#7-materialized-views-for-real-time-aggregation)
8. [.NET Core Integration](#8-net-core-integration)
9. [Next.js Frontend Integration](#9-nextjs-frontend-integration)
10. [Query Examples — Product Analytics](#10-query-examples--product-analytics)
11. [Grafana Dashboard Setup](#11-grafana-dashboard-setup)
12. [Backup & Maintenance](#12-backup--maintenance)
13. [Monitoring & Alerting](#13-monitoring--alerting)
14. [Troubleshooting](#14-troubleshooting)

---

## 1. Architecture Overview

```
┌─────────────────┐         ┌─────────────────┐
│   Next.js App   │────────▶│  .NET Core API  │
│  (sends events) │  POST   │  /api/analytics  │
└─────────────────┘         └────────┬─────────┘
                                     │
                          ┌──────────┴──────────┐
                          │                     │
                    ┌─────▼─────┐        ┌──────▼──────┐
                    │ PostgreSQL│        │  ClickHouse  │
                    │  (OLTP)   │        │  (Analytics) │
                    │ CRM, Auth │        │  Events, KPIs│
                    └───────────┘        └──────────────┘
                                               │
                                        ┌──────▼──────┐
                                        │   Grafana    │
                                        │ (Dashboards) │
                                        └─────────────┘
```

**Why this split:**
- PostgreSQL stays your transactional database (contacts, companies, roles, settings)
- ClickHouse handles append-only analytics events (page views, clicks, feature usage, sessions)
- No impact on existing PostgreSQL performance
- ClickHouse compresses analytics data 10-20x and queries billions of rows in milliseconds

---

## 2. Server Requirements

### Minimum (up to ~10M events/day)

| Resource | Recommendation |
|----------|---------------|
| CPU | 4 cores |
| RAM | 16 GB |
| Disk | 100 GB NVMe SSD |
| OS | Ubuntu 22.04 / 24.04 LTS |

### Recommended (10M-100M events/day)

| Resource | Recommendation |
|----------|---------------|
| CPU | 8+ cores |
| RAM | 32 GB |
| Disk | 500 GB NVMe SSD |
| OS | Ubuntu 22.04 / 24.04 LTS |

> **OVHCloud tip:** A B2-30 or B2-60 instance works well. You can run ClickHouse on the same server as PostgreSQL if traffic is moderate, but a dedicated instance is better for production.

---

## 3. Install ClickHouse on OVHCloud

### 3.1 SSH into your OVHCloud server

```bash
ssh user@your-ovh-server-ip
```

### 3.2 Install ClickHouse (Ubuntu/Debian)

```bash
# Install prerequisites
sudo apt-get update
sudo apt-get install -y apt-transport-https ca-certificates curl gnupg

# Add ClickHouse GPG key
curl -fsSL 'https://packages.clickhouse.com/rpm/lts/repodata/repomd.xml.key' | \
  sudo gpg --dearmor -o /usr/share/keyrings/clickhouse-keyring.gpg

# Add ClickHouse repository (LTS — recommended for production)
echo "deb [signed-by=/usr/share/keyrings/clickhouse-keyring.gpg] \
  https://packages.clickhouse.com/deb stable main" | \
  sudo tee /etc/apt/sources.list.d/clickhouse.list

# Install ClickHouse server and client
sudo apt-get update
sudo apt-get install -y clickhouse-server clickhouse-client

# During installation, you'll be prompted to set a password for the 'default' user.
# SET A STRONG PASSWORD — do not leave it blank.
```

### 3.3 Start ClickHouse

```bash
# Start the service
sudo systemctl start clickhouse-server

# Enable auto-start on boot
sudo systemctl enable clickhouse-server

# Verify it's running
sudo systemctl status clickhouse-server

# Test connection
clickhouse-client --password your_password -q "SELECT version()"
```

Expected output: something like `24.8.x.x`

---

## 4. Configure ClickHouse

### 4.1 Main config — `/etc/clickhouse-server/config.xml`

Key settings to adjust:

```xml
<!-- Listen on all interfaces (needed if .NET backend is on a different server) -->
<!-- Default is localhost only — which is safer if on the same server -->
<listen_host>0.0.0.0</listen_host>

<!-- HTTP port (used by .NET client) -->
<http_port>8123</http_port>

<!-- Native TCP port (used by clickhouse-client) -->
<tcp_port>9000</tcp_port>

<!-- Data storage path -->
<path>/var/lib/clickhouse/</path>

<!-- Logging -->
<logger>
    <level>warning</level>
    <log>/var/log/clickhouse-server/clickhouse-server.log</log>
    <errorlog>/var/log/clickhouse-server/clickhouse-server.err.log</errorlog>
    <size>100M</size>
    <count>5</count>
</logger>

<!-- Memory limits -->
<max_server_memory_usage_to_ram_ratio>0.8</max_server_memory_usage_to_ram_ratio>

<!-- Max concurrent queries -->
<max_concurrent_queries>100</max_concurrent_queries>
```

### 4.2 Create an override file (preferred over editing config.xml)

```bash
sudo mkdir -p /etc/clickhouse-server/config.d
sudo nano /etc/clickhouse-server/config.d/custom.xml
```

```xml
<?xml version="1.0"?>
<clickhouse>
    <!-- Listen on all interfaces if backend is remote -->
    <listen_host>0.0.0.0</listen_host>

    <!-- Async inserts for high-throughput small writes -->
    <profiles>
        <default>
            <async_insert>1</async_insert>
            <wait_for_async_insert>1</wait_for_async_insert>
            <async_insert_busy_timeout_ms>1000</async_insert_busy_timeout_ms>
        </default>
    </profiles>
</clickhouse>
```

### 4.3 Restart ClickHouse

```bash
sudo systemctl restart clickhouse-server
```

---

## 5. Security Hardening

### 5.1 Create a dedicated analytics user (do not use `default` for your app)

```sql
-- Connect as default user
clickhouse-client --password your_default_password

-- Create database
CREATE DATABASE IF NOT EXISTS analytics;

-- Create application user with limited permissions
CREATE USER analytics_app
  IDENTIFIED BY 'STRONG_PASSWORD_HERE'
  DEFAULT DATABASE analytics;

-- Grant only what's needed
GRANT INSERT, SELECT ON analytics.* TO analytics_app;

-- Create a read-only user for Grafana
CREATE USER grafana_reader
  IDENTIFIED BY 'ANOTHER_STRONG_PASSWORD'
  DEFAULT DATABASE analytics;

GRANT SELECT ON analytics.* TO grafana_reader;
```

### 5.2 Firewall rules (UFW)

```bash
# Allow ClickHouse HTTP port only from your backend server IP
sudo ufw allow from YOUR_BACKEND_SERVER_IP to any port 8123

# Allow native port only from your server (for clickhouse-client)
sudo ufw allow from 127.0.0.1 to any port 9000

# Allow Grafana server if separate
sudo ufw allow from YOUR_GRAFANA_IP to any port 8123

# Block all other access to these ports (default deny)
sudo ufw enable
```

### 5.3 Enable HTTPS (optional but recommended for remote connections)

Add to `/etc/clickhouse-server/config.d/ssl.xml`:

```xml
<?xml version="1.0"?>
<clickhouse>
    <https_port>8443</https_port>
    <openSSL>
        <server>
            <certificateFile>/etc/ssl/certs/clickhouse.pem</certificateFile>
            <privateKeyFile>/etc/ssl/private/clickhouse.key</privateKeyFile>
            <loadDefaultCAFile>true</loadDefaultCAFile>
        </server>
    </openSSL>
</clickhouse>
```

You can use Let's Encrypt certificates or your OVHCloud-provided certs.

---

## 6. Design the Analytics Schema

### 6.1 Core events table

```sql
CREATE TABLE analytics.events
(
    -- Identity
    event_id        UUID DEFAULT generateUUIDv4(),

    -- Timing
    event_time      DateTime64(3, 'UTC'),
    event_date      Date DEFAULT toDate(event_time),

    -- User context
    user_id         String,                          -- your app's user ID
    org_id          String,                          -- organization/tenant ID
    session_id      String,                          -- browser session
    anonymous_id    String DEFAULT '',               -- pre-login tracking

    -- Event data
    event_name      LowCardinality(String),          -- 'page_view', 'button_click', 'feature_used'
    event_category  LowCardinality(String),          -- 'navigation', 'engagement', 'conversion'

    -- Page context
    page_url        String DEFAULT '',
    page_title      String DEFAULT '',
    referrer        String DEFAULT '',

    -- Properties (flexible JSON for event-specific data)
    properties      String DEFAULT '{}',             -- JSON string

    -- Device & environment
    device_type     LowCardinality(String) DEFAULT '',  -- 'desktop', 'mobile', 'tablet'
    browser         LowCardinality(String) DEFAULT '',
    os              LowCardinality(String) DEFAULT '',
    screen_width    UInt16 DEFAULT 0,
    screen_height   UInt16 DEFAULT 0,

    -- Geo (populate server-side from IP)
    country         LowCardinality(String) DEFAULT '',
    city            String DEFAULT '',

    -- Request metadata
    ip              String DEFAULT '',
    user_agent      String DEFAULT '',

    -- Data skipping indexes for faster filtering
    INDEX idx_event_name event_name TYPE set(100) GRANULARITY 4,
    INDEX idx_user_id user_id TYPE bloom_filter(0.01) GRANULARITY 4,
    INDEX idx_org_id org_id TYPE bloom_filter(0.01) GRANULARITY 4,
    INDEX idx_session_id session_id TYPE bloom_filter(0.01) GRANULARITY 4
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_date)
ORDER BY (org_id, event_name, user_id, event_time)
TTL event_date + INTERVAL 12 MONTH DELETE
SETTINGS index_granularity = 8192;
```

### 6.2 User sessions table (for session analytics)

```sql
CREATE TABLE analytics.sessions
(
    session_id      String,
    user_id         String,
    org_id          String,

    session_start   DateTime64(3, 'UTC'),
    session_end     DateTime64(3, 'UTC'),
    session_date    Date DEFAULT toDate(session_start),

    page_views      UInt32 DEFAULT 0,
    events_count    UInt32 DEFAULT 0,
    duration_sec    UInt32 DEFAULT 0,

    entry_page      String DEFAULT '',
    exit_page       String DEFAULT '',

    device_type     LowCardinality(String) DEFAULT '',
    browser         LowCardinality(String) DEFAULT '',
    country         LowCardinality(String) DEFAULT '',

    INDEX idx_user_id user_id TYPE bloom_filter(0.01) GRANULARITY 4,
    INDEX idx_org_id org_id TYPE bloom_filter(0.01) GRANULARITY 4
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(session_date)
ORDER BY (org_id, user_id, session_start)
TTL session_date + INTERVAL 12 MONTH DELETE
SETTINGS index_granularity = 8192;
```

### 6.3 Feature usage tracking

```sql
CREATE TABLE analytics.feature_usage
(
    event_time      DateTime64(3, 'UTC'),
    event_date      Date DEFAULT toDate(event_time),

    user_id         String,
    org_id          String,

    feature_name    LowCardinality(String),      -- 'contacts', 'deals', 'meetings', 'reports'
    action          LowCardinality(String),      -- 'view', 'create', 'edit', 'delete', 'export'

    duration_ms     UInt32 DEFAULT 0,            -- time spent on feature
    properties      String DEFAULT '{}',

    INDEX idx_feature feature_name TYPE set(50) GRANULARITY 4,
    INDEX idx_org org_id TYPE bloom_filter(0.01) GRANULARITY 4
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_date)
ORDER BY (org_id, feature_name, user_id, event_time)
TTL event_date + INTERVAL 12 MONTH DELETE
SETTINGS index_granularity = 8192;
```

---

## 7. Materialized Views for Real-Time Aggregation

Materialized views in ClickHouse auto-aggregate data as it arrives — no cron jobs needed.

### 7.1 Daily active users per org

```sql
-- Target table
CREATE TABLE analytics.daily_active_users
(
    event_date      Date,
    org_id          String,
    unique_users    AggregateFunction(uniq, String),
    total_events    AggregateFunction(sum, UInt64)
)
ENGINE = AggregatingMergeTree
PARTITION BY toYYYYMM(event_date)
ORDER BY (org_id, event_date);

-- Materialized view (auto-populates from events)
CREATE MATERIALIZED VIEW analytics.mv_daily_active_users
TO analytics.daily_active_users
AS SELECT
    event_date,
    org_id,
    uniqState(user_id) AS unique_users,
    sumState(toUInt64(1)) AS total_events
FROM analytics.events
GROUP BY event_date, org_id;
```

Query it:

```sql
SELECT
    event_date,
    org_id,
    uniqMerge(unique_users) AS dau,
    sumMerge(total_events) AS events
FROM analytics.daily_active_users
WHERE event_date >= today() - 30
GROUP BY event_date, org_id
ORDER BY event_date DESC;
```

### 7.2 Feature usage summary (hourly rollup)

```sql
CREATE TABLE analytics.hourly_feature_stats
(
    hour            DateTime,
    org_id          String,
    feature_name    LowCardinality(String),
    action          LowCardinality(String),
    count           UInt64,
    unique_users    AggregateFunction(uniq, String)
)
ENGINE = AggregatingMergeTree
PARTITION BY toYYYYMM(hour)
ORDER BY (org_id, feature_name, hour);

CREATE MATERIALIZED VIEW analytics.mv_hourly_feature_stats
TO analytics.hourly_feature_stats
AS SELECT
    toStartOfHour(event_time) AS hour,
    org_id,
    feature_name,
    action,
    count() AS count,
    uniqState(user_id) AS unique_users
FROM analytics.feature_usage
GROUP BY hour, org_id, feature_name, action;
```

### 7.3 Page views per page (daily)

```sql
CREATE TABLE analytics.daily_page_views
(
    event_date  Date,
    org_id      String,
    page_url    String,
    views       UInt64,
    unique_viewers AggregateFunction(uniq, String)
)
ENGINE = AggregatingMergeTree
PARTITION BY toYYYYMM(event_date)
ORDER BY (org_id, event_date, page_url);

CREATE MATERIALIZED VIEW analytics.mv_daily_page_views
TO analytics.daily_page_views
AS SELECT
    event_date,
    org_id,
    page_url,
    count() AS views,
    uniqState(user_id) AS unique_viewers
FROM analytics.events
WHERE event_name = 'page_view'
GROUP BY event_date, org_id, page_url;
```

---

## 8. .NET Core Integration

### 8.1 Install NuGet package

```bash
dotnet add package ClickHouse.Driver --version 8.*
```

> `ClickHouse.Driver` (formerly `ClickHouse.Client`) is the official C# client. It uses the HTTP protocol and supports bulk inserts, compression, and ADO.NET patterns.

### 8.2 Configuration — `appsettings.json`

```json
{
  "ClickHouse": {
    "Host": "your-clickhouse-server-ip",
    "Port": 8123,
    "Database": "analytics",
    "Username": "analytics_app",
    "Password": "STRONG_PASSWORD_HERE",
    "UseCompression": true,
    "Timeout": 30
  }
}
```

### 8.3 ClickHouse connection settings class

```csharp
// Settings/ClickHouseSettings.cs
namespace YourApp.Settings;

public class ClickHouseSettings
{
    public string Host { get; set; } = "localhost";
    public int Port { get; set; } = 8123;
    public string Database { get; set; } = "analytics";
    public string Username { get; set; } = "default";
    public string Password { get; set; } = "";
    public bool UseCompression { get; set; } = true;
    public int Timeout { get; set; } = 30;

    public string ConnectionString =>
        $"Host={Host};Port={Port};Database={Database};Username={Username};Password={Password}";
}
```

### 8.4 Analytics event model

```csharp
// Models/Analytics/AnalyticsEvent.cs
namespace YourApp.Models.Analytics;

public class AnalyticsEvent
{
    public DateTime EventTime { get; set; } = DateTime.UtcNow;
    public string UserId { get; set; } = "";
    public string OrgId { get; set; } = "";
    public string SessionId { get; set; } = "";
    public string AnonymousId { get; set; } = "";
    public string EventName { get; set; } = "";
    public string EventCategory { get; set; } = "";
    public string PageUrl { get; set; } = "";
    public string PageTitle { get; set; } = "";
    public string Referrer { get; set; } = "";
    public string Properties { get; set; } = "{}";
    public string DeviceType { get; set; } = "";
    public string Browser { get; set; } = "";
    public string Os { get; set; } = "";
    public ushort ScreenWidth { get; set; }
    public ushort ScreenHeight { get; set; }
    public string Country { get; set; } = "";
    public string City { get; set; } = "";
    public string Ip { get; set; } = "";
    public string UserAgent { get; set; } = "";
}
```

### 8.5 Analytics service with buffered writes (Channel-based, same pattern as your HubSpot sync)

```csharp
// Services/Analytics/ClickHouseAnalyticsService.cs
using System.Threading.Channels;
using ClickHouse.Driver.ADO;
using ClickHouse.Driver.Copy;
using ClickHouse.Driver.Utility;
using Microsoft.Extensions.Options;
using YourApp.Models.Analytics;
using YourApp.Settings;

namespace YourApp.Services.Analytics;

public interface IAnalyticsService
{
    void Track(AnalyticsEvent evt);
    void TrackPageView(string userId, string orgId, string pageUrl, string pageTitle, string sessionId);
    void TrackFeatureUsage(string userId, string orgId, string feature, string action);
}

public class ClickHouseAnalyticsService : IAnalyticsService, IHostedService, IDisposable
{
    private readonly Channel<AnalyticsEvent> _channel;
    private readonly ClickHouseSettings _settings;
    private readonly ILogger<ClickHouseAnalyticsService> _logger;
    private Task? _processingTask;
    private CancellationTokenSource? _cts;

    // Tuning knobs
    private const int BatchSize = 1000;
    private const int FlushIntervalMs = 2000;  // Flush every 2 seconds even if batch isn't full
    private const int ChannelCapacity = 50_000;

    public ClickHouseAnalyticsService(
        IOptions<ClickHouseSettings> settings,
        ILogger<ClickHouseAnalyticsService> logger)
    {
        _settings = settings.Value;
        _logger = logger;
        _channel = Channel.CreateBounded<AnalyticsEvent>(new BoundedChannelOptions(ChannelCapacity)
        {
            FullMode = BoundedChannelFullMode.DropOldest  // Never block the API thread
        });
    }

    // === Public API — fire-and-forget, non-blocking ===

    public void Track(AnalyticsEvent evt)
    {
        _channel.Writer.TryWrite(evt);
    }

    public void TrackPageView(string userId, string orgId, string pageUrl, string pageTitle, string sessionId)
    {
        Track(new AnalyticsEvent
        {
            UserId = userId,
            OrgId = orgId,
            EventName = "page_view",
            EventCategory = "navigation",
            PageUrl = pageUrl,
            PageTitle = pageTitle,
            SessionId = sessionId
        });
    }

    public void TrackFeatureUsage(string userId, string orgId, string feature, string action)
    {
        Track(new AnalyticsEvent
        {
            UserId = userId,
            OrgId = orgId,
            EventName = "feature_used",
            EventCategory = "engagement",
            Properties = System.Text.Json.JsonSerializer.Serialize(new { feature, action })
        });
    }

    // === Background processing ===

    public Task StartAsync(CancellationToken cancellationToken)
    {
        _cts = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        _processingTask = Task.Run(() => ProcessEventsAsync(_cts.Token), _cts.Token);
        _logger.LogInformation("ClickHouse analytics background service started");
        return Task.CompletedTask;
    }

    public async Task StopAsync(CancellationToken cancellationToken)
    {
        _channel.Writer.Complete();
        if (_processingTask != null)
            await _processingTask;
        _logger.LogInformation("ClickHouse analytics background service stopped");
    }

    private async Task ProcessEventsAsync(CancellationToken ct)
    {
        var batch = new List<AnalyticsEvent>(BatchSize);

        while (!ct.IsCancellationRequested)
        {
            try
            {
                // Wait for at least one event or timeout
                using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
                timeoutCts.CancelAfter(FlushIntervalMs);

                try
                {
                    while (batch.Count < BatchSize)
                    {
                        var evt = await _channel.Reader.ReadAsync(timeoutCts.Token);
                        batch.Add(evt);
                    }
                }
                catch (OperationCanceledException) when (!ct.IsCancellationRequested)
                {
                    // Timeout — flush what we have
                }

                if (batch.Count > 0)
                {
                    await FlushBatchAsync(batch);
                    batch.Clear();
                }
            }
            catch (ChannelClosedException)
            {
                // Channel closed during shutdown — flush remaining
                if (batch.Count > 0)
                    await FlushBatchAsync(batch);
                break;
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested)
            {
                if (batch.Count > 0)
                    await FlushBatchAsync(batch);
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing analytics batch, dropping {Count} events", batch.Count);
                batch.Clear();
            }
        }
    }

    private async Task FlushBatchAsync(List<AnalyticsEvent> batch)
    {
        try
        {
            using var connection = new ClickHouseConnection(_settings.ConnectionString);
            await connection.OpenAsync();

            using var bulkCopy = new ClickHouseBulkCopy(connection)
            {
                DestinationTableName = "events",
                BatchSize = batch.Count,
                MaxDegreeOfParallelism = 2,
                ColumnNames = new[]
                {
                    "event_time", "user_id", "org_id", "session_id", "anonymous_id",
                    "event_name", "event_category", "page_url", "page_title", "referrer",
                    "properties", "device_type", "browser", "os", "screen_width",
                    "screen_height", "country", "city", "ip", "user_agent"
                }
            };

            await bulkCopy.InitAsync();

            var rows = batch.Select(e => new object[]
            {
                e.EventTime, e.UserId, e.OrgId, e.SessionId, e.AnonymousId,
                e.EventName, e.EventCategory, e.PageUrl, e.PageTitle, e.Referrer,
                e.Properties, e.DeviceType, e.Browser, e.Os, e.ScreenWidth,
                e.ScreenHeight, e.Country, e.City, e.Ip, e.UserAgent
            });

            await bulkCopy.WriteToServerAsync(rows);
            _logger.LogDebug("Flushed {Count} analytics events to ClickHouse", batch.Count);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to flush {Count} events to ClickHouse", batch.Count);
            // Events are lost — in production, consider writing to a dead-letter file
        }
    }

    public void Dispose()
    {
        _cts?.Cancel();
        _cts?.Dispose();
    }
}
```

### 8.6 Analytics API controller

```csharp
// Controllers/AnalyticsController.cs
using Microsoft.AspNetCore.Mvc;
using YourApp.Models.Analytics;
using YourApp.Services.Analytics;

namespace YourApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsService _analytics;

    public AnalyticsController(IAnalyticsService analytics)
    {
        _analytics = analytics;
    }

    /// <summary>
    /// Receives a batch of analytics events from the frontend.
    /// </summary>
    [HttpPost("events")]
    public IActionResult TrackEvents([FromBody] List<AnalyticsEvent> events)
    {
        foreach (var evt in events)
        {
            // Enrich with server-side data
            evt.Ip = HttpContext.Connection.RemoteIpAddress?.ToString() ?? "";
            evt.UserAgent = Request.Headers.UserAgent.ToString();
            evt.EventTime = DateTime.UtcNow;

            _analytics.Track(evt);
        }

        return Ok(new { received = events.Count });
    }

    /// <summary>
    /// Simple page view tracker.
    /// </summary>
    [HttpPost("pageview")]
    public IActionResult TrackPageView([FromBody] PageViewRequest request)
    {
        var userId = User.FindFirst("sub")?.Value ?? "";
        var orgId = User.FindFirst("org_id")?.Value ?? "";

        _analytics.TrackPageView(userId, orgId, request.Url, request.Title, request.SessionId);
        return Ok();
    }
}

public class PageViewRequest
{
    public string Url { get; set; } = "";
    public string Title { get; set; } = "";
    public string SessionId { get; set; } = "";
}
```

### 8.7 Register services in `Program.cs`

```csharp
// In Program.cs — add these registrations

// ClickHouse configuration
builder.Services.Configure<ClickHouseSettings>(
    builder.Configuration.GetSection("ClickHouse"));

// Register analytics service as both IAnalyticsService and IHostedService
builder.Services.AddSingleton<ClickHouseAnalyticsService>();
builder.Services.AddSingleton<IAnalyticsService>(sp =>
    sp.GetRequiredService<ClickHouseAnalyticsService>());
builder.Services.AddHostedService(sp =>
    sp.GetRequiredService<ClickHouseAnalyticsService>());
```

### 8.8 Add analytics tracking to existing controllers

Example — track when a user views contacts:

```csharp
// In your existing ContactController.cs, inject and use IAnalyticsService
public class ContactController : ControllerBase
{
    private readonly IAnalyticsService _analytics;
    // ... other dependencies

    public ContactController(IAnalyticsService analytics /* ... */)
    {
        _analytics = analytics;
    }

    [HttpGet]
    public async Task<IActionResult> GetContacts(/* params */)
    {
        // ... existing logic ...

        _analytics.TrackFeatureUsage(userId, orgId, "contacts", "list_view");
        return Ok(result);
    }
}
```

---

## 9. Next.js Frontend Integration

### 9.1 Analytics client library

Create `lib/analytics.ts`:

```typescript
// lib/analytics.ts

interface AnalyticsEvent {
  eventName: string;
  eventCategory: string;
  pageUrl?: string;
  pageTitle?: string;
  sessionId?: string;
  properties?: Record<string, any>;
  deviceType?: string;
  browser?: string;
  os?: string;
  screenWidth?: number;
  screenHeight?: number;
}

class Analytics {
  private queue: AnalyticsEvent[] = [];
  private flushInterval: ReturnType<typeof setInterval> | null = null;
  private sessionId: string;
  private apiUrl: string;

  constructor(apiUrl: string) {
    this.apiUrl = apiUrl;
    this.sessionId = this.getOrCreateSessionId();
    this.startAutoFlush();
  }

  private getOrCreateSessionId(): string {
    if (typeof window === "undefined") return "";
    let id = sessionStorage.getItem("analytics_session_id");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("analytics_session_id", id);
    }
    return id;
  }

  private getDeviceInfo() {
    if (typeof window === "undefined") return {};
    const ua = navigator.userAgent;
    return {
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      deviceType: /Mobile|Android/i.test(ua)
        ? "mobile"
        : /Tablet|iPad/i.test(ua)
          ? "tablet"
          : "desktop",
    };
  }

  track(eventName: string, category: string, properties?: Record<string, any>) {
    const device = this.getDeviceInfo();
    this.queue.push({
      eventName,
      eventCategory: category,
      sessionId: this.sessionId,
      pageUrl: typeof window !== "undefined" ? window.location.href : "",
      pageTitle: typeof document !== "undefined" ? document.title : "",
      properties,
      ...device,
    });

    // Auto-flush if queue gets large
    if (this.queue.length >= 20) {
      this.flush();
    }
  }

  pageView() {
    this.track("page_view", "navigation");
  }

  featureUsed(feature: string, action: string, extra?: Record<string, any>) {
    this.track("feature_used", "engagement", { feature, action, ...extra });
  }

  buttonClick(buttonId: string, context?: string) {
    this.track("button_click", "interaction", { buttonId, context });
  }

  private startAutoFlush() {
    if (typeof window === "undefined") return;
    // Flush every 5 seconds
    this.flushInterval = setInterval(() => this.flush(), 5000);
    // Flush on page unload
    window.addEventListener("beforeunload", () => this.flush());
    // Flush on visibility change (tab switch)
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") this.flush();
    });
  }

  private async flush() {
    if (this.queue.length === 0) return;
    const events = [...this.queue];
    this.queue = [];

    try {
      // Use sendBeacon for reliability on page unload
      if (navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(events)], {
          type: "application/json",
        });
        navigator.sendBeacon(`${this.apiUrl}/api/analytics/events`, blob);
      } else {
        await fetch(`${this.apiUrl}/api/analytics/events`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(events),
          keepalive: true,
        });
      }
    } catch {
      // Put events back in queue for retry
      this.queue.unshift(...events);
    }
  }

  destroy() {
    if (this.flushInterval) clearInterval(this.flushInterval);
    this.flush();
  }
}

// Singleton instance
export const analytics = typeof window !== "undefined"
  ? new Analytics(process.env.NEXT_PUBLIC_API_URL || "")
  : ({
      track: () => {},
      pageView: () => {},
      featureUsed: () => {},
      buttonClick: () => {},
      destroy: () => {},
    } as unknown as Analytics);
```

### 9.2 Route change tracking (App Router)

Create `components/AnalyticsProvider.tsx`:

```tsx
"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { analytics } from "@/lib/analytics";

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    analytics.pageView();
  }, [pathname]);

  return <>{children}</>;
}
```

Add to your root layout:

```tsx
// app/layout.tsx
import { AnalyticsProvider } from "@/components/AnalyticsProvider";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AnalyticsProvider>{children}</AnalyticsProvider>
      </body>
    </html>
  );
}
```

### 9.3 Track feature usage in components

```tsx
import { analytics } from "@/lib/analytics";

function ContactsPage() {
  const handleExport = () => {
    analytics.featureUsed("contacts", "export", { format: "csv" });
    // ... actual export logic
  };

  const handleCreate = () => {
    analytics.featureUsed("contacts", "create");
    // ... actual create logic
  };

  return (
    <div>
      <button onClick={handleCreate}>New Contact</button>
      <button onClick={handleExport}>Export</button>
    </div>
  );
}
```

---

## 10. Query Examples — Product Analytics

### Daily Active Users (last 30 days)

```sql
SELECT
    event_date,
    uniq(user_id) AS dau
FROM analytics.events
WHERE event_date >= today() - 30
GROUP BY event_date
ORDER BY event_date;
```

### Weekly Active Users

```sql
SELECT
    toStartOfWeek(event_date) AS week,
    uniq(user_id) AS wau
FROM analytics.events
WHERE event_date >= today() - 90
GROUP BY week
ORDER BY week;
```

### Most Used Features

```sql
SELECT
    feature_name,
    action,
    count() AS usage_count,
    uniq(user_id) AS unique_users
FROM analytics.feature_usage
WHERE event_date >= today() - 30
GROUP BY feature_name, action
ORDER BY usage_count DESC
LIMIT 20;
```

### User Retention (Day-1, Day-7, Day-30)

```sql
WITH new_users AS (
    SELECT
        user_id,
        min(event_date) AS first_seen
    FROM analytics.events
    WHERE event_date >= today() - 60
    GROUP BY user_id
)
SELECT
    nu.first_seen AS cohort_date,
    count(DISTINCT nu.user_id) AS cohort_size,
    count(DISTINCT IF(e.event_date = nu.first_seen + 1, e.user_id, NULL)) AS day1_retained,
    count(DISTINCT IF(e.event_date = nu.first_seen + 7, e.user_id, NULL)) AS day7_retained,
    count(DISTINCT IF(e.event_date = nu.first_seen + 30, e.user_id, NULL)) AS day30_retained
FROM new_users nu
LEFT JOIN analytics.events e ON nu.user_id = e.user_id
GROUP BY cohort_date
ORDER BY cohort_date;
```

### Funnel: Signup → First Contact → First Deal

```sql
SELECT
    count(DISTINCT user_id) AS total_users,
    count(DISTINCT IF(event_name = 'signup', user_id, NULL)) AS signed_up,
    count(DISTINCT IF(event_name = 'feature_used'
        AND JSONExtractString(properties, 'feature') = 'contacts'
        AND JSONExtractString(properties, 'action') = 'create', user_id, NULL)) AS created_contact,
    count(DISTINCT IF(event_name = 'feature_used'
        AND JSONExtractString(properties, 'feature') = 'deals'
        AND JSONExtractString(properties, 'action') = 'create', user_id, NULL)) AS created_deal
FROM analytics.events
WHERE event_date >= today() - 30;
```

### Avg Session Duration by Org

```sql
SELECT
    org_id,
    avg(duration_sec) AS avg_session_seconds,
    avg(page_views) AS avg_pages_per_session,
    count() AS total_sessions
FROM analytics.sessions
WHERE session_date >= today() - 7
GROUP BY org_id
ORDER BY total_sessions DESC;
```

---

## 11. Grafana Dashboard Setup

### 11.1 Install Grafana on your OVHCloud server

```bash
# Add Grafana repo
sudo apt-get install -y software-properties-common
sudo add-apt-repository "deb https://apt.grafana.com stable main"
wget -q -O - https://apt.grafana.com/gpg.key | sudo apt-key add -
sudo apt-get update

# Install
sudo apt-get install -y grafana

# Start
sudo systemctl start grafana-server
sudo systemctl enable grafana-server
```

Grafana runs on port 3000 by default. Access at `http://your-server-ip:3000`.

### 11.2 Add ClickHouse as a data source

1. Go to **Configuration → Data Sources → Add data source**
2. Search for **ClickHouse**
3. Install the ClickHouse plugin if not present:
   ```bash
   grafana-cli plugins install grafana-clickhouse-datasource
   sudo systemctl restart grafana-server
   ```
4. Configure:
   - **Server address:** `localhost` (or ClickHouse IP)
   - **Server port:** `8123`
   - **Username:** `grafana_reader`
   - **Password:** (the one you set earlier)
   - **Default database:** `analytics`

### 11.3 Suggested dashboard panels

| Panel | Query | Visualization |
|-------|-------|---------------|
| DAU trend | Daily uniq users from `events` | Time series line |
| Feature heatmap | Usage counts by feature × day | Heatmap |
| Top pages | Page views by URL | Bar chart |
| Session duration | Avg duration over time | Stat + sparkline |
| Retention curve | Cohort retention percentages | Table |
| Events/sec | `count() / 60` over 1-min windows | Gauge |
| Org leaderboard | Events per org | Table sorted |

---

## 12. Backup & Maintenance

### 12.1 Backup with `clickhouse-backup`

```bash
# Install clickhouse-backup
wget https://github.com/Altinity/clickhouse-backup/releases/latest/download/clickhouse-backup-linux-amd64.tar.gz
tar -xzf clickhouse-backup-linux-amd64.tar.gz
sudo mv clickhouse-backup /usr/local/bin/

# Configure — /etc/clickhouse-backup/config.yml
```

```yaml
# /etc/clickhouse-backup/config.yml
general:
  remote_storage: s3
  backups_to_keep_local: 3
  backups_to_keep_remote: 14

clickhouse:
  host: localhost
  port: 9000
  username: default
  password: "YOUR_DEFAULT_PASSWORD"

s3:
  access_key: "YOUR_OVH_S3_ACCESS_KEY"
  secret_key: "YOUR_OVH_S3_SECRET_KEY"
  bucket: "your-clickhouse-backups"
  endpoint: "https://s3.gra.io.cloud.ovh.net"    # OVHCloud Object Storage (S3-compatible)
  region: "gra"
```

```bash
# Create local backup
clickhouse-backup create

# Upload to OVHCloud Object Storage
clickhouse-backup upload latest

# Automate with cron — daily at 3 AM
echo "0 3 * * * /usr/local/bin/clickhouse-backup create_remote" | sudo crontab -
```

### 12.2 Restore from backup

```bash
# List available backups
clickhouse-backup list remote

# Download and restore
clickhouse-backup download BACKUP_NAME
clickhouse-backup restore BACKUP_NAME
```

### 12.3 Regular maintenance

```bash
# Check table sizes
clickhouse-client --password YOUR_PASSWORD -q "
SELECT
    database,
    table,
    formatReadableSize(sum(bytes_on_disk)) AS size,
    sum(rows) AS total_rows,
    count() AS parts
FROM system.parts
WHERE active AND database = 'analytics'
GROUP BY database, table
ORDER BY sum(bytes_on_disk) DESC
"

# Force merge small parts (run weekly)
clickhouse-client --password YOUR_PASSWORD -q "
OPTIMIZE TABLE analytics.events FINAL
"

# Check for TTL deletions working
clickhouse-client --password YOUR_PASSWORD -q "
SELECT
    min(event_date) AS oldest_data,
    max(event_date) AS newest_data,
    count() AS total_rows
FROM analytics.events
"
```

---

## 13. Monitoring & Alerting

### 13.1 Key system metrics to monitor

```sql
-- Active queries
SELECT count() FROM system.processes;

-- Memory usage
SELECT
    formatReadableSize(sum(memory_usage)) AS current_memory,
    max(peak_memory_usage) AS peak_memory
FROM system.processes;

-- Disk usage
SELECT
    name,
    formatReadableSize(free_space) AS free,
    formatReadableSize(total_space) AS total
FROM system.disks;

-- Insert rate (last hour)
SELECT
    toStartOfMinute(event_time) AS minute,
    sum(written_rows) AS rows_inserted
FROM system.query_log
WHERE event_time >= now() - INTERVAL 1 HOUR
  AND type = 'QueryFinish'
  AND query_kind = 'Insert'
GROUP BY minute
ORDER BY minute;
```

### 13.2 Health check endpoint

Add to your .NET API:

```csharp
// In your health check setup
builder.Services.AddHealthChecks()
    .AddCheck("clickhouse", async (ct) =>
    {
        try
        {
            using var conn = new ClickHouseConnection(connectionString);
            await conn.OpenAsync(ct);
            var result = await conn.ExecuteScalarAsync("SELECT 1");
            return HealthCheckResult.Healthy();
        }
        catch (Exception ex)
        {
            return HealthCheckResult.Unhealthy(ex.Message);
        }
    });
```

---

## 14. Troubleshooting

### ClickHouse won't start

```bash
# Check logs
sudo tail -100 /var/log/clickhouse-server/clickhouse-server.err.log

# Common fixes
sudo chown -R clickhouse:clickhouse /var/lib/clickhouse
sudo chown -R clickhouse:clickhouse /var/log/clickhouse-server
```

### Connection refused from .NET backend

```bash
# Verify ClickHouse is listening on the right interface
sudo ss -tlnp | grep 8123

# If only on localhost, update listen_host in config
# Also check firewall
sudo ufw status
```

### Slow inserts

- Make sure you're using bulk inserts (ClickHouseBulkCopy), not individual INSERT statements
- Enable async inserts in config (Section 4.2)
- Check if too many small parts: `SELECT count() FROM system.parts WHERE active AND table = 'events'`
  - If >300, run `OPTIMIZE TABLE analytics.events FINAL`

### High memory usage

```sql
-- Find expensive queries
SELECT
    query,
    peak_memory_usage,
    read_rows,
    elapsed
FROM system.query_log
WHERE event_time >= now() - INTERVAL 1 HOUR
ORDER BY peak_memory_usage DESC
LIMIT 10;
```

### Data not appearing in tables

```sql
-- Check if events are arriving
SELECT count(), max(event_time) FROM analytics.events;

-- Check materialized view status
SELECT
    name,
    total_rows,
    total_bytes
FROM system.tables
WHERE database = 'analytics';
```

---

## Quick Start Checklist

- [ ] Provision OVHCloud server (min 4 cores, 16GB RAM, NVMe SSD)
- [ ] Install ClickHouse (Section 3)
- [ ] Apply custom config (Section 4)
- [ ] Create `analytics` database and users (Section 5.1)
- [ ] Set up firewall rules (Section 5.2)
- [ ] Create tables (Section 6)
- [ ] Create materialized views (Section 7)
- [ ] Add `ClickHouse.Driver` NuGet package to .NET project
- [ ] Implement `ClickHouseAnalyticsService` (Section 8.5)
- [ ] Register in `Program.cs` (Section 8.7)
- [ ] Add analytics endpoint (Section 8.6)
- [ ] Add frontend analytics client (Section 9.1)
- [ ] Wire up route tracking (Section 9.2)
- [ ] Install Grafana + ClickHouse plugin (Section 11)
- [ ] Set up backups (Section 12)
- [ ] Set up monitoring (Section 13)
