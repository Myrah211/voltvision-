
from pathlib import Path
from flask import Flask, render_template

# Get the main project folder
BASE_DIR = Path(__file__).resolve().parent

# Configure Flask
app = Flask(
    __name__,
    template_folder=str(BASE_DIR / "front-end" / "templates"),
    static_folder=str(BASE_DIR / "front-end"),
    static_url_path="/static"
)
print("Project folder:", BASE_DIR)
print("Template folder:", app.jinja_loader.searchpath)
print(
    "Meter reading file exists:",
    (BASE_DIR / "front-end" / "templates" / "meterreading.html").is_file()
)

@app.route("/")
@app.route("/dashboard")
def dashboard():
    return render_template(
        "index.html",
        current_user="Demo User",
        current_role="user"
    )

@app.route("/appliances")
def appliances():
    return "Appliances page"

# Meter Readings Page
@app.route("/readings", methods=["GET", "POST"])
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

if __name__ == "__main__":
    print("Static folder:", app.static_folder)
    print("Static URL:", app.static_url_path)
    app.run(host="127.0.0.1", port=8000, debug=True)
