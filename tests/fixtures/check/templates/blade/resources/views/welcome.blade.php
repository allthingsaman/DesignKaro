{{-- The home page --}}
<x-layout title="Kerr Street Books">
    <h1>{{ __('Books we read twice') }}</h1>
    @if ($featured)
        <p>{{ $featured->blurb }}</p>
    @endif
    <ul class="hero">
        @foreach ($books as $book)
            <li>
                <a href="{{ route('books.show', $book) }}">{{ $book->title }}</a>
                <img src="{{ $book->cover_url }}" alt="{{ $book->title }}" width="400" height="600">
            </li>
        @endforeach
    </ul>
    <form method="POST" action="{{ route('newsletter') }}">
        @csrf
        <label for="email">{{ __('Email') }}</label>
        <input id="email" type="email" name="email">
        <x-button type="submit">{{ __('Send me the monthly list') }}</x-button>
    </form>
    <p>Write to us at orders@kerrstreetbooks.ca</p>
</x-layout>
