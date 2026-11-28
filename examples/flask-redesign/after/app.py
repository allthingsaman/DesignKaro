"""Kaapi Works: a small Flask app (fictional roastery, DesignKaro example).

Run it with:  pip install flask  then  flask --app app run
"""
from flask import Flask, render_template, request

app = Flask(__name__)

# The owner's facts. Everything the pages show about coffees, prices,
# roast days and delivery comes from here.
COFFEES = [
    {
        "slug": "baba-budangiri",
        "name": "Baba Budangiri Estate",
        "emoji": "⛰️",
        "description": "Washed arabica from the legendary Baba Budangiri hills. Bright, clean and elegant.",
        "weight": "250 g",
        "price": 520,
        "featured": False,
    },
    {
        "slug": "monsoon-malabar",
        "name": "Monsoon Malabar",
        "emoji": "🌧️",
        "description": "A bold, earthy cup with low acidity and a smooth, full-bodied finish.",
        "weight": "250 g",
        "price": 480,
        "featured": True,
    },
    {
        "slug": "house-blend",
        "name": "House Blend",
        "emoji": "☕",
        "description": "Our everyday blend. Balanced, chocolatey and perfect for any brewing method.",
        "weight": "250 g",
        "price": 420,
        "featured": False,
    },
]

GRINDS = [
    {"value": "whole-bean", "label": "Whole Bean"},
    {"value": "filter", "label": "Filter"},
    {"value": "espresso", "label": "Espresso"},
]

# Kaapi Works sells online, so instead of opening hours it has roast days
# and delivery times.
HOURS = {
    "roast_days": ["Tuesdays", "Fridays"],
    "shipping_days": "3–5",
    "free_shipping_above": 1000,
    "email": "orders@kaapiworks.in",
}


def page_data(**extra):
    return {"coffees": COFFEES, "grinds": GRINDS, "hours": HOURS, **extra}


@app.get("/")
def index():
    return render_template("index.html", **page_data())


@app.get("/menu")
def menu():
    return render_template("menu.html", **page_data())


@app.post("/api/order")
def order():
    """The order form posts here. A real shop would save or email the order;
    this example only shows a thank-you line on the same page."""
    by_slug = {c["slug"]: c for c in COFFEES}
    coffee = by_slug.get(request.form.get("coffee", ""))
    thanks = {
        "name": request.form.get("name", "").strip() or "friend",
        "quantity": request.form.get("quantity", "1"),
        "coffee": coffee["name"] if coffee else "your coffee",
    }
    return render_template("index.html", **page_data(thanks=thanks))


@app.errorhandler(404)
def not_found(error):
    return render_template("404.html", **page_data()), 404
