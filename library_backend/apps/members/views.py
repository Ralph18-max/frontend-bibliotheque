from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from datetime import timedelta
from .models import Member
from .serializers import MemberSerializer

class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'is_subscribed', 'profession', 'gender']
    search_fields = ['first_name', 'last_name', 'phone']
    ordering_fields = ['last_name', 'first_name', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Statistiques sur les membres"""
        total = self.get_queryset().count()
        subscribed = self.get_queryset().filter(is_subscribed=True).count()
        active = self.get_queryset().filter(status='ACTIVE').count()
        
        by_profession = {}
        for profession in Member.PROFESSION_CHOICES:
            by_profession[profession[0]] = self.get_queryset().filter(profession=profession[0]).count()
        
        return Response({
            'total': total,
            'subscribed': subscribed,
            'non_subscribed': total - subscribed,
            'active': active,
            'blocked': total - active,
            'by_profession': by_profession
        })
    
    @action(detail=True, methods=['post'])
    def block(self, request, pk=None):
        """Bloquer un membre"""
        member = self.get_object()
        member.status = 'BLOCKED'
        member.save()
        return Response({'status': 'membre bloqué'})
    
    @action(detail=True, methods=['post'])
    def unblock(self, request, pk=None):
        """Débloquer un membre"""
        member = self.get_object()
        member.status = 'ACTIVE'
        member.save()
        return Response({'status': 'membre débloqué'})
    
    @action(detail=True, methods=['get'])
    def loan_history(self, request, pk=None):
        """Historique des emprunts d'un membre"""
        member = self.get_object()
        from apps.loans.serializers import LoanSerializer
        loans = member.loans.all().order_by('-borrow_date')
        serializer = LoanSerializer(loans, many=True)
        return Response(serializer.data)

