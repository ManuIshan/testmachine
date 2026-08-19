# Learning Path Builder

A single-page Learning Path Builder application built for the machine test using Django REST Framework, Vanilla JavaScript, HTML5, CSS3, and Bootstrap 5.

## Features

- Displays available learning modules dynamically from the Django REST API
- Shows module title, description, and difficulty tier
- Supports prerequisite relationships between modules
- Prevents users from selecting a module before its prerequisite
- Prevents removal of a prerequisite while a dependent module is selected
- Add and remove modules dynamically
- Displays the selected learning path in order
- Saves the selected learning path through the Django REST API
- Backend validation prevents invalid learning paths
- Bootstrap 5 responsive two-column layout
- Bootstrap alerts for success and validation errors
- Loading states for API operations
- LocalStorage persistence for the selected learning path
- Responsive design for desktop, tablet, and mobile

## Technologies

### Backend

- Python
- Django
- Django REST Framework
- SQLite

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript
- Bootstrap 5
- Bootstrap Icons
- Fetch API
- LocalStorage

## Project Structure

```text
test/
│
├── backend/
│   ├── config/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── asgi.py
│   │   └── wsgi.py
│   │
│   ├── modules/
│   │   ├── migrations/
│   │   ├── __init__.py
│   │   ├── admin.py
│   │   ├── apps.py
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   └── views.py
│   │
│   ├── manage.py
│   └── db.sqlite3
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   └── app.js
│   │
│   └── index.html
│
├── .gitignore
└── README.md