<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? 'Kerr Street Books' }}</title>
    <meta name="description" content="{{ $description ?? 'A bookshop on Kerr Street.' }}">
    <link rel="icon" href="{{ asset('favicon.ico') }}">
    <meta property="og:image" content="{{ asset('og.jpg') }}">
    <meta property="og:image:alt" content="The shop window">
    @vite(['resources/css/app.css'])
    <style>
        @media (prefers-reduced-motion: reduce) { * { animation: none; } }
    </style>
</head>
<body>
    <header class="wrap"><a href="{{ route('home') }}">{{ config('app.name') }}</a></header>
    <main id="main" class="wrap">
        {{ $slot }}
    </main>
</body>
</html>
