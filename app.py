
from pathlib import Path
from flask import Flask, render_template

BASE_DIR = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "front-end" / "templates"),
    static_folder=str(BASE_DIR / "front-end"),
    static_url_path="/static"
)


# =================================
# PUBLIC LANDING PAGE
# =================================

@app.route("/")
def home():
    return render_template("index.html")


# =================================
# LOGIN AND REGISTRATION
# Temporary pages until implemented
# =================================

@app.route("/login")
def login():
    return "Login page will be developed here"


@app.route("/register")
def register():
    return "Registration page will be developed here"


# =================================
# USER DASHBOARD
# =================================

@app.route("/dashboard")
def dashboard():
    return render_template(
        "base.html",
        current_user="Demo User",
        current_role="user"
    )


# =================================
# SIDEBAR ROUTES
# =================================

# =================================
# APPLIANCES PAGE
# =================================

@app.route("/appliances")
def appliances():
    return render_template(
        "appliances.html",
        current_user="Demo User",
        current_role="user",
        appliances=[]
    )


@app.route("/readings")
def readings():
    return render_template(
        "meterreading.html",
        current_user="Demo User",
        current_role="user",
        readings=[]
    )


@app.route("/calculator")
def calculator():
    return "Energy Calculator page"


@app.route("/analytics")
def analytics():
    return "Analytics page"


@app.route("/monitoring")
def monitoring():
    return "Live Monitoring page"


@app.route("/history")
def history():
    return "Consumption History page"


@app.route("/simulator")
def simulator():
    return "Savings Simulator page"


@app.route("/admin")
def admin():
    return "Admin page"


@app.route("/logout")
def logout():
    return "Logout page"


# =================================
# RUN APPLICATION
# =================================

if __name__ == "__main__":
    print("Project folder:", BASE_DIR)
    print("Template folder:", app.jinja_loader.searchpath)
    print("Static folder:", app.static_folder)

    app.run(
        host="127.0.0.1",
        port=8000,
        debug=True
    )
