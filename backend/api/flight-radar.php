<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

require_once __DIR__ . '/../services/FlightRadarService.php';

try {
    $service = new FlightRadarService();

    $data = $service->getAircraft();

    http_response_code(200);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR
    );
} catch (Throwable $error) {
    http_response_code(500);

    echo json_encode([
        'error' => 'Failed to load aircraft data',
    ], JSON_UNESCAPED_UNICODE);
}

exit;
