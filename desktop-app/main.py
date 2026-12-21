
import webview
import os
import sys

APP_NAME = "AryAI"
APP_URL = "https://aryai.arh336782.workers.dev"

def get_icon():
    if getattr(sys, "frozen", False):
        return os.path.join(
            sys._MEIPASS, "app.ico"
        )
    return os.path.join(
        os.path.dirname(os.path.abspath(__file__)),
        "app.ico"
    )

window = webview.create_window(
    title=APP_NAME,
    url=APP_URL,
    width=1200,
    height=800,
    min_size=(800, 550),
    background_color="#071d20",
    text_select=True
)

webview.start(
    debug=False,
    private_mode=False
)
