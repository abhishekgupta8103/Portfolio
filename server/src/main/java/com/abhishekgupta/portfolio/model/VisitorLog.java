package com.abhishekgupta.portfolio.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "visitors")
public class VisitorLog {
    @Id
    private String id;
    @Indexed(unique = true)
    private String sessionId;
    private String route;
    private String deviceCategory;
    private String browserCategory;
    private String timezone;
    private Instant visitedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }
    public String getRoute() { return route; }
    public void setRoute(String route) { this.route = route; }
    public String getDeviceCategory() { return deviceCategory; }
    public void setDeviceCategory(String deviceCategory) { this.deviceCategory = deviceCategory; }
    public String getBrowserCategory() { return browserCategory; }
    public void setBrowserCategory(String browserCategory) { this.browserCategory = browserCategory; }
    public String getTimezone() { return timezone; }
    public void setTimezone(String timezone) { this.timezone = timezone; }
    public Instant getVisitedAt() { return visitedAt; }
    public void setVisitedAt(Instant visitedAt) { this.visitedAt = visitedAt; }
}
