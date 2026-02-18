import { useEffect } from "react";
import { PushNotifications, Token, PushNotificationSchema, ActionPerformed } from "@capacitor/push-notifications";
import { Capacitor } from "@capacitor/core";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

export const useNotifications = () => {
    const { toast } = useToast();
    const navigate = useNavigate();

    const saveTokenToSupabase = async (token: string) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const platform = Capacitor.getPlatform(); // 'ios', 'android', or 'web'

            // Upsert the token
            const { error } = await supabase
                .from('push_tokens' as any)
                .upsert({
                    user_id: user.id,
                    token: token,
                    platform: platform === 'web' ? 'web' : platform,
                }, { onConflict: 'token' });

            if (error) {
                console.error('Error saving push token:', error.message);
            } else {
                console.log('Push token saved successfully');
            }
        } catch (err) {
            console.error('Unexpected error saving token:', err);
        }
    };

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        // Request permission to use push notifications
        // iOS will prompt user and return if they granted permission or not
        // Android will return granted as it doesn't prompt for permission
        PushNotifications.requestPermissions().then(result => {
            if (result.receive === 'granted') {
                // Register with Apple / Google to receive push notifications
                PushNotifications.register();
            } else {
                // Show some error
                console.warn("Push notification permission denied");
            }
        });

        // On success, we should be able to receive notifications
        PushNotifications.addListener('registration', (token: Token) => {
            console.log('Push registration success, token: ' + token.value);
            saveTokenToSupabase(token.value);
        });

        // Some issue with our setup and push will not work
        PushNotifications.addListener('registrationError', (error: any) => {
            console.error('Error on registration: ' + JSON.stringify(error));
        });

        // Show us the notification payload if the app is open on our device
        PushNotifications.addListener('pushNotificationReceived', (notification: PushNotificationSchema) => {
            toast({
                title: notification.title || "New Notification",
                description: notification.body || "",
            });
        });

        // Method called when tapping on a notification
        PushNotifications.addListener('pushNotificationActionPerformed', (notification: ActionPerformed) => {
            console.log('Push action performed: ' + JSON.stringify(notification));
            const data = notification.notification.data;
            if (data?.url) {
                navigate(data.url);
            }
        });

        return () => {
            PushNotifications.removeAllListeners();
        };
    }, [toast]);
};
