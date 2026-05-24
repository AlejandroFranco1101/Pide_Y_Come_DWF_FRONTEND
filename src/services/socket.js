import { Client } from "@stomp/stompjs";

let client = null;

export const connectSocket = (onMessage) => {
  client = new Client({
    brokerURL: "ws://localhost:8080/ws",
    reconnectDelay: 5000,

    onConnect: () => {
      client.subscribe("/topic/orders", (msg) => {
        onMessage(JSON.parse(msg.body));
      });
    },

    onStompError: (frame) => {
      console.error("Error WS:", frame);
    },
  });

  client.activate();
};
