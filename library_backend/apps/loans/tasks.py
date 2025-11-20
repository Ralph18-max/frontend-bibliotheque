from celery import shared_task
from django.utils import timezone
from .models import Loan
from utils.sms_sender import send_sms

@shared_task
def update_overdue_loans():
    """Mettre à jour le statut des emprunts en retard"""
    today = timezone.now().date()
    
    # Trouver les emprunts actifs dépassés
    overdue_loans = Loan.objects.filter(
        status='ACTIVE',
        due_date__lt=today
    )
    
    updated_count = overdue_loans.update(status='OVERDUE')
    return f"{updated_count} emprunts marqués en retard"


@shared_task
def send_overdue_reminders():
    """Envoyer des rappels SMS pour les emprunts en retard"""
    from django.conf import settings
    
    if not settings.LIBRARY_CONFIG['SMS_REMINDER_ENABLED']:
        return "Rappels SMS désactivés"
    
    overdue_loans = Loan.objects.filter(
        status='OVERDUE',
        reminder_sent=False
    ).select_related('book', 'member')
    
    sent_count = 0
    for loan in overdue_loans:
        message = (
            f"Bibliothèque Grand-Bassam : Le livre '{loan.book.title}' "
            f"était à retourner le {loan.due_date}. "
            f"Merci de le ramener au plus vite."
        )
        
        try:
            send_sms(loan.member.phone, message)
            loan.reminder_sent = True
            loan.save()
            sent_count += 1
        except Exception as e:
            print(f"Erreur envoi SMS à {loan.member.phone}: {e}")
    
    return f"{sent_count} rappels SMS envoyés"
