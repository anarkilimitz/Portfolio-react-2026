<?php

declare(strict_types=1);

final class FlightRadarService
{
    /**
     * Временные тестовые данные.
     * Это не реальные воздушные суда.
     */
    public function getAircraft(): array
    {
        return [
            'source' => 'demo',
            'updatedAt' => gmdate('c'),

            'aircraft' => [
                [
                    'icao24' => 'test001',
                    'callsign' => 'TEST001',
                    'originCountry' => 'Russia',

                    'longitude' => 37.6173,
                    'latitude' => 55.7558,

                    'altitude' => 10500,
                    'velocity' => 230,
                    'trueTrack' => 75,

                    'verticalRate' => 0,
                    'onGround' => false,

                    'lastContact' => time(),
                ],
                [
                    'icao24' => 'test002',
                    'callsign' => 'TEST002',
                    'originCountry' => 'Russia',

                    'longitude' => 82.9346,
                    'latitude' => 55.0084,

                    'altitude' => 9200,
                    'velocity' => 210,
                    'trueTrack' => 145,

                    'verticalRate' => -2,
                    'onGround' => false,

                    'lastContact' => time(),
                ],
                [
                    'icao24' => 'test003',
                    'callsign' => 'TEST003',
                    'originCountry' => 'Russia',

                    'longitude' => 129.6755,
                    'latitude' => 62.0355,

                    'altitude' => 11000,
                    'velocity' => 245,
                    'trueTrack' => 270,

                    'verticalRate' => 1,
                    'onGround' => false,

                    'lastContact' => time(),
                ],
            ],
        ];
    }
}
