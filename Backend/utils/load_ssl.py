import os
import certifi
from dotenv import load_dotenv

class load_ssl:
    def __init__(self):
        load_dotenv()
        os.environ['SSL_CERT_FILE'] = certifi.where()
        os.environ['REQUEST_CA_BUNDLE'] = certifi.where()