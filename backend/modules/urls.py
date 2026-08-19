from django.urls import path

from .views import module_list, save_path


urlpatterns = [
    path('modules/', module_list, name='module-list'),
    path('save-path/', save_path, name='save-path'),
]