#!/bin/bash

# Configuration
PROJECT_ID="ekctzsppxvxwlpudexng"
GAMES=("mtg" "pokemon" "yugioh" "onepiece" "lorcana")

echo "Starting catalog synchronization for all games..."

for GAME in "${GAMES[@]}"; do
    echo "----------------------------------------"
    echo "Syncing $GAME..."
    
    # We use -k (insecure) because local Supabase or some environments might have cert issues
    # We expect the user to have the SERVICE_ROLE_KEY as an environment variable
    if [ -z "$SUPABASE_SERVICE_ROLE_KEY" ]; then
        echo "Error: SUPABASE_SERVICE_ROLE_KEY is not set."
        echo "Please set it before running this script: export SUPABASE_SERVICE_ROLE_KEY=your_key"
        exit 1
    fi

    RESPONSE=$(curl -s -X POST "https://$PROJECT_ID.supabase.co/functions/v1/sync-catalog" \
        -H "Authorization: Bearer $SUPABASE_SERVICE_ROLE_KEY" \
        -H "Content-Type: application/json" \
        -d "{\"game\": \"$GAME\"}")

    echo "Response: $RESPONSE"
done

echo "----------------------------------------"
echo "Catalog sync complete!"
