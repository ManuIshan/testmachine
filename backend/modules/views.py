from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status

from .models import Module
from .serializers import ModuleSerializer


@api_view(['GET'])
def module_list(request):
    modules = Module.objects.all()
    serializer = ModuleSerializer(modules, many=True)

    return Response(serializer.data)


@api_view(['POST'])
def save_path(request):
    selected_ids = request.data.get('selected_ids')

    if not isinstance(selected_ids, list):
        return Response(
            {
                'error': 'selected_ids must be an array.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    selected_ids = set(selected_ids)

    modules = Module.objects.filter(id__in=selected_ids)

    if len(modules) != len(selected_ids):
        return Response(
            {
                'error': 'One or more selected module IDs are invalid.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    for module in modules:
        if module.prerequisite:
            if module.prerequisite.id not in selected_ids:
                return Response(
                    {
                        'error': (
                            f'"{module.title}" requires '
                            f'"{module.prerequisite.title}" first.'
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

    return Response(
        {
            'message': 'Learning path saved successfully.',
            'selected_ids': list(selected_ids)
        },
        status=status.HTTP_200_OK
    )