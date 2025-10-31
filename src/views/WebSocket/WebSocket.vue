<template>
  <div class="container">
    <h2>WebSocket 测试</h2>

    <!-- 显示 WebSocket 连接状态 -->
    <p class="status">连接状态: {{ connectionStatus }}</p>

    <!-- 显示接收到的消息 -->
    <div class="messages">
      <p>接收到的消息:</p>
      <div
        v-for="(message, index) in receivedMessages"
        :key="index"
        class="received-message-box"
      >
        {{ message }}
      </div>
    </div>

    <!-- 发送消息区域 -->
    <div class="send-message">
      <input type="text" v-model="messageToSend" placeholder="输入消息..." />
      <button @click="sendMessage">发送消息</button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      connectionStatus: "未连接",
      websocket: null,
      receivedMessages: [],
      messageToSend: "",
      reconnectAttempts: 0, // 重连尝试次数
      reconnectDelay: 3000, // 初始重连延迟，3秒
    };
  },
  methods: {
    initWebSocket() {
      this.websocket = new WebSocket(`wss://qixiaomi.xyz:8303?token=${this.$getCache("token")}`);

      this.websocket.onopen = () => {
        this.connectionStatus = "已连接";
        this.reconnectAttempts = 0; // 重连成功，重置尝试次数
      };

      this.websocket.onclose = () => {
        this.connectionStatus = "连接已关闭";
        this.handleReconnect(); // 连接关闭时尝试重连
      };

      this.websocket.onmessage = (event) => {
        this.receivedMessages.push(event.data);
      };

      this.websocket.onerror = (error) => {
        console.error("WebSocket 错误:", error);
      };
    },
    
    // 发送消息
    sendMessage() {
      if (this.websocket && this.websocket.readyState === WebSocket.OPEN) {
        this.websocket.send(this.messageToSend);
        this.messageToSend = "";
      } else {
        alert("WebSocket 连接未打开，无法发送消息");
      }
    },

    // 重连逻辑
    handleReconnect() {
      if (this.reconnectAttempts < 5) { // 最大尝试次数限制
        setTimeout(() => {
          this.reconnectAttempts++;
          this.connectionStatus = `重新连接中...（尝试 ${this.reconnectAttempts} 次）`;
          this.initWebSocket(); // 重新初始化 WebSocket
        }, this.reconnectDelay);
      } else {
        this.connectionStatus = "重连失败，请检查网络或服务器状态";
      }
    },
  },
  mounted() {
    this.initWebSocket();
  },
  beforeDestroy() {
    if (this.websocket) {
      this.websocket.close();
    }
  },
};
</script>

<style>
.container {
  padding: 20px;
  max-width: 600px;
  margin: auto;
  background-color: #f7f7f7;
  border-radius: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.status {
  font-weight: bold;
  margin-bottom: 10px;
}

.messages {
  margin-bottom: 20px;
}

.received-message-box {
  background-color: #e1f5fe;
  /* 淡蓝色背景 */
  border-radius: 10px;
  padding: 10px;
  margin: 5px 0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  align-self: flex-start;
  /* 使接收到的消息左对齐 */
}

.send-message {
  display: flex;
}

input {
  flex: 1;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-right: 10px;
}

button {
  padding: 8px 15px;
  background-color: #5b88ec;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

button:hover {
  background-color: #4a7bcc;
}
</style>
