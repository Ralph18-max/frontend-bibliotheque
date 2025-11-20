from rest_framework import serializers
from .models import Member
from django.conf import settings

class MemberSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(read_only=True)
    can_borrow = serializers.BooleanField(read_only=True)
    active_loans_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Member
        fields = [
            'id', 'last_name', 'first_name', 'full_name', 'gender',
            'phone', 'profession',
            'is_subscribed', 'subscription_fee', 'subscription_date', 'subscription_expiry',
            'photo', 'status', 'visit_date',
            'can_borrow', 'active_loans_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at', 'subscription_fee']
    
    def get_active_loans_count(self, obj):
        from apps.loans.models import Loan
        return Loan.objects.filter(
            member=obj,
            status__in=['ACTIVE', 'OVERDUE']
        ).count()
    
    def validate(self, data):
        # Si abonné, photo obligatoire
        if data.get('is_subscribed', False):
            if not data.get('photo') and not (self.instance and self.instance.photo):
                raise serializers.ValidationError({
                    'photo': 'La photo est obligatoire pour les membres abonnés'
                })
        
        # Calculer les frais d'abonnement si abonné
        if data.get('is_subscribed', False):
            profession = data.get('profession', self.instance.profession if self.instance else None)
            if profession:
                data['subscription_fee'] = settings.LIBRARY_CONFIG['SUBSCRIPTION_FEES'].get(profession, 0)
        
        return data