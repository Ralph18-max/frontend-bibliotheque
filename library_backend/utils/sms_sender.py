import requests
from django.conf import settings

def send_sms(phone_number, message):
    """
    Envoyer un SMS via une API (Twilio, etc.)
    À adapter selon le fournisseur SMS choisi
    """
    if not settings.LIBRARY_CONFIG['SMS_REMINDER_ENABLED']:
        print(f"[SMS DÉSACTIVÉ] À {phone_number}: {message}")
        return
    
    # Exemple avec Twilio (à adapter)
    # from twilio.rest import Client
    # client = Client(account_sid, auth_token)
    # message = client.messages.create(
    #     body=message,
    #     from_='+xxx',
    #     to=phone_number
    # )
    
    print(f"[SMS] Envoyé à {phone_number}: {message}")
    return True

