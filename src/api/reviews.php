<?php
/* Čistě v autě – Google recenze (Places API New), cache 24 h.
   Klíč je v config.php (mimo git). Volá se z webu jako GET /api/reviews.php */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: public, max-age=3600');
header('Access-Control-Allow-Origin: https://cistevaute.cz');

$cfg = @include __DIR__ . '/config.php';
$key = $cfg['key'] ?? '';
$placeId = $cfg['placeId'] ?? 'ChIJl6tg4aLvCkcRPzg_eqjWCYY';
$ttl = 24 * 3600;
$cacheDir = __DIR__ . '/cache';
$cacheFile = $cacheDir . '/reviews.json';

if (!$key) { http_response_code(500); echo json_encode(['error' => 'missing_key']); exit; }
if (!is_dir($cacheDir)) @mkdir($cacheDir, 0755, true);

// čerstvá cache → rovnou vrátit
if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < $ttl && empty($_GET['refresh'])) {
  readfile($cacheFile); exit;
}

function fetchPlace($placeId, $key) {
  $url = 'https://places.googleapis.com/v1/places/' . rawurlencode($placeId) . '?languageCode=cs';
  $headers = ["X-Goog-Api-Key: $key", 'X-Goog-FieldMask: id,displayName,rating,userRatingCount,googleMapsUri,reviews'];
  if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_HTTPHEADER => $headers, CURLOPT_TIMEOUT => 8]);
    $body = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
  } else {
    $ctx = stream_context_create(['http' => ['header' => implode("\r\n", $headers), 'timeout' => 8, 'ignore_errors' => true]]);
    $body = @file_get_contents($url, false, $ctx);
    $code = isset($http_response_header[0]) && preg_match('/\s(\d{3})\s/', $http_response_header[0], $m) ? (int)$m[1] : 0;
  }
  if ($code !== 200 || !$body) return null;
  return json_decode($body, true);
}

$p = fetchPlace($placeId, $key);
if (!$p || !isset($p['rating'])) {
  // chyba API → vrátit starou cache, pokud existuje
  if (is_file($cacheFile)) { readfile($cacheFile); exit; }
  http_response_code(502); echo json_encode(['error' => 'api_unavailable']); exit;
}

$reviews = [];
foreach (($p['reviews'] ?? []) as $r) {
  $text = $r['text']['text'] ?? ($r['originalText']['text'] ?? '');
  if ((int)($r['rating'] ?? 0) < 4 || trim($text) === '') continue; // na web jen 4–5★ s textem
  $reviews[] = [
    'author' => $r['authorAttribution']['displayName'] ?? 'Zákazník',
    'photo' => $r['authorAttribution']['photoUri'] ?? '',
    'profile' => $r['authorAttribution']['uri'] ?? '',
    'rating' => (int)$r['rating'],
    'text' => $text,
    'when' => $r['relativePublishTimeDescription'] ?? '',
    'time' => $r['publishTime'] ?? '',
    'url' => $r['googleMapsUri'] ?? '',
  ];
}
$out = [
  'name' => $p['displayName']['text'] ?? 'Čistě v autě',
  'rating' => $p['rating'],
  'count' => $p['userRatingCount'] ?? 0,
  'mapsUrl' => $p['googleMapsUri'] ?? '',
  'writeUrl' => 'https://search.google.com/local/writereview?placeid=' . $placeId,
  'reviewsUrl' => 'https://search.google.com/local/reviews?placeid=' . $placeId,
  'updated' => gmdate('c'),
  'reviews' => $reviews,
];
$json = json_encode($out, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
@file_put_contents($cacheFile, $json, LOCK_EX);
echo $json;
