<?php
const SITE_NAME = 'Workshop Notes';
function load_page(string $slug): array {
    return json_decode(file_get_contents(__DIR__ . "/pages/$slug.json"), true);
}
