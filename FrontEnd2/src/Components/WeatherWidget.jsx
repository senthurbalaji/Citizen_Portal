import React, { useState, useEffect } from 'react';

const WeatherWidget = () => {
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchWeather = async (lat, lon, locationName = null) => {
            let displayedName = locationName;

            // If no name provided (i.e. detected location), try to reverse geocode
            if (!displayedName) {
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
                    const data = await response.json();
                    if (data && data.address) {
                        // Prioritize City, then Town, then Village, then Suburb
                        displayedName = data.address.city ||
                            data.address.town ||
                            data.address.village ||
                            data.address.suburb ||
                            data.address.state_district ||
                            "Chennai";
                    } else {
                        displayedName = "Chennai";
                    }
                } catch (error) {
                    displayedName = "Chennai";
                }
            }

            try {
                const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
                const data = await response.json();
                setWeather({ ...data.current_weather, name: displayedName });
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch weather", err);
                setLoading(false);
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    fetchWeather(position.coords.latitude, position.coords.longitude);
                },
                (error) => {
                    fetchWeather(13.0827, 80.2707, "Chennai");
                },
                { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
            );
        } else {
            fetchWeather(13.0827, 80.2707, "Chennai");
        }
    }, []);

    if (loading) return <div className="text-center p-3 text-muted">Loading weather...</div>;
    if (!weather) return <div className="text-center p-3 text-muted">Weather unavailable</div>;

    const isHot = weather.temperature > 30;

    return (
        <div className="dashboard-card weather-widget-card p-0 overflow-hidden h-100">
            <div className={`weather-widget-content ${isHot ? 'hot' : ''}`}>
                <div className="d-flex justify-content-between align-items-start">
                    <div>
                        <h6 className="text-muted mb-1 text-uppercase small fw-bold">Current Weather</h6>
                        <h4 className="fw-bold mb-0">{weather.name}</h4>
                    </div>
                    <div className={`weather-widget-icon ${isHot ? 'hot' : 'cool'}`}>
                        <i className={`bi bi-${isHot ? 'sun-fill' : 'cloud-sun-fill'} fs-4`}></i>
                    </div>
                </div>

                <div className="mt-3">
                    <div className="d-flex align-items-baseline">
                        <h2 className="display-5 fw-bold mb-0">{Math.round(weather.temperature)}°</h2>
                        <span className="ms-1 text-muted fs-5">C</span>
                    </div>
                    <p className="mb-0 text-muted small">
                        <i className="bi bi-wind me-1"></i> Wind {weather.windspeed} km/h
                    </p>
                </div>
            </div>
        </div>
    );
};

export default WeatherWidget;
