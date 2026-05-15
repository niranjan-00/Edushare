#!/bin/bash
while true; do
    cd /home/z/my-project/mini-services/edushare-api
    python3 -u app.py
    echo "Flask crashed, restarting in 2s..."
    sleep 2
done
