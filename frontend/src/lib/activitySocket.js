import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client/dist/sockjs';


const WS_URL = 'http://localhost:8080/ws';
const ACTIVITY_TOPIC = '/topic/activity';
const RECONNECT_DELAY = 5000;

let stompClient = null;

/**
 * Connect to the backend WebSocket and subscribe to activity updates.
 * @param {(event: object) => void} onEvent - callback receiving parsed activity objects
 * @returns {void}
 */
export function connectActivity(onEvent) {
    // Reuse existing connection
    if (stompClient && stompClient.connected) {
        console.log('[WS] Already connected, skipping.');
        return;
    }

    try {
        stompClient = new Client({
            // Use SockJS as the WebSocket factory
            webSocketFactory: () => new SockJS(WS_URL),

            // Reconnect automatically after 5s
            reconnectDelay: RECONNECT_DELAY,

            // Logging
            debug: (msg) => {
                // Only log connection-relevant messages, skip heartbeat noise
                if (msg.includes('connected') || msg.includes('CONNECT') || msg.includes('ERROR') || msg.includes('DISCONNECT')) {
                    console.log('[WS]', msg);
                }
            },

            onConnect: (frame) => {
                console.log('[WS] Connected to activity feed');

                stompClient.subscribe(ACTIVITY_TOPIC, (message) => {
                    try {
                        const event = JSON.parse(message.body);
                        console.log('[WS] Activity event received:', event);
                        if (onEvent) {
                            onEvent(event);
                        }
                    } catch (e) {
                        console.error('[WS] Failed to parse activity message:', e);
                    }
                });
            },

            onStompError: (frame) => {
                console.error('[WS] STOMP error:', frame.headers?.['message']);
                console.error('[WS] Details:', frame.body);
            },

            onWebSocketError: (event) => {
                console.error('[WS] WebSocket error — backend may be offline');
            },

            onDisconnect: () => {
                console.log('[WS] Disconnected. Will retry in', RECONNECT_DELAY / 1000, 's');
            },
        });

        stompClient.activate();
    } catch (e) {
        console.error('[WS] Failed to initialize WebSocket client:', e);
    }
}

/**
 * Disconnect from the WebSocket.
 */
export function disconnectActivity() {
    if (stompClient) {
        console.log('[WS] Disconnecting...');
        try {
            stompClient.deactivate();
        } catch (e) {
            console.error('[WS] Error during disconnect:', e);
        }
        stompClient = null;
    }
}
