from rest_framework import serializers
from .models import Loan
from apps.books.serializers import BookSerializer
from apps.members.serializers import MemberSerializer
from django.conf import settings

class LoanSerializer(serializers.ModelSerializer):
    book_details = BookSerializer(source='book', read_only=True)
    member_details = MemberSerializer(source='member', read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    days_overdue = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Loan
        fields = [
            'id', 'book', 'book_details', 'member', 'member_details',
            'borrow_date', 'due_date', 'return_date',
            'status', 'is_overdue', 'days_overdue', 'reminder_sent',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'status']
    
    def validate(self, data):
        book = data.get('book')
        member = data.get('member')
        
        # Vérifier que le membre peut emprunter
        if member and not member.can_borrow:
            if not member.is_subscribed:
                raise serializers.ValidationError("Seuls les membres abonnés peuvent emprunter des livres")
            elif member.status != 'ACTIVE':
                raise serializers.ValidationError("Ce membre est bloqué")
            else:
                from apps.loans.models import Loan
                active_loans = Loan.objects.filter(
                    member=member,
                    status__in=['ACTIVE', 'OVERDUE']
                ).count()
                max_loans = settings.LIBRARY_CONFIG['MAX_LOANS_PER_USER']
                raise serializers.ValidationError(
                    f"Ce membre a déjà {active_loans} emprunt(s) actif(s). Maximum autorisé : {max_loans}"
                )
        
        # Vérifier disponibilité du livre
        if book and book.available_copies <= 0:
            raise serializers.ValidationError("Ce livre n'est pas disponible")
        
        return data
    
    def create(self, validated_data):
        # Décrémenter les copies disponibles
        book = validated_data['book']
        book.available_copies -= 1
        book.save()
        
        return super().create(validated_data)


class ReturnLoanSerializer(serializers.Serializer):
    """Serializer pour le retour d'un livre"""
    return_date = serializers.DateField(required=False)
    
    def validate_return_date(self, value):
        if value and value > timezone.now().date():
            raise serializers.ValidationError("La date de retour ne peut pas être dans le futur")
        return value


class ExtendLoanSerializer(serializers.Serializer):
    """Serializer pour prolonger un emprunt"""
    extension_days = serializers.IntegerField(min_value=1, max_value=30, default=14)

