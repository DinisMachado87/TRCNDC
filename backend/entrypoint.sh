#!/bin/sh
set -e # abort on the first failure -- never start a server on a stale schema
python manage.py migrate --noinput # bring the schema up to date before accepting traffic
exec "$@" # replace this shell with the CMD, so it becomes PID 1
