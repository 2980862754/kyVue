<template>
  <div class="shutdown-page">
    <!-- 已移除头部标题栏 -->

    <div class="content-container">
      <!-- 左侧原因选择区域 -->
      <div class="reason-grid">
        <div v-for="(item, index) in buttonList" :key="index" :style="{ backgroundColor: item.value2 }" :class="{
          'reason-item-bt': true,
          'active': selectedReason === item.name,
          'disabled': disabledReasonId === item.id  // 通过ID匹配控制禁用样式
        }" @click="selectReason(item)">
          {{ item.name }}
        </div>
      </div>

      <!-- 右侧设备信息区域 -->
      <div class="device-info">
        <div class="form-group">
          <Select filterable size="large" v-model="selectedDevice" @on-change="selectOrder" placeholder="请选择设备">
            <Option v-for="option in deviceOptions" :value="option" :key="option">
              {{ option.machineName }}
            </Option>
          </Select>
        </div>

        <div class="form-group">
          <Select filterable v-model="select_operator" size="large" placeholder="请选择操作工">
            <Option v-for="option in operator_List" :value="option" :key="option">
              {{ option.userName }}
            </Option>
          </Select>
        </div>

        <div class="form-group">
          <Select filterable size="large" v-model="currentOrder" @on-change="orderSelect" placeholder="请选择订单">
            <Option v-for="option in OrderList" :value="option" :key="option">
              {{ option.orderNumber }}
            </Option>
          </Select>
        </div>

        <!-- 订单按钮组 -->
        <div class="order-btn-group">
          <Button :disabled="BegindisabledStatus" @click="BeginOrder" type="primary" class="order-btn begin-btn">
            订单开始
          </Button>
          <Button :disabled="EndindisabledStatus" @click="EndOrder" type="primary" class="order-btn end-btn">
            订单结束
          </Button>
          <Button :disabled="PensionindisabledStatus" @click="PensionOrder" type="primary" class="order-btn pause-btn">
            订单暂停
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      // 左侧原因列表数据
      buttonList: [],
      selectedReason: "",
      disabledReasonId: null,  // 仅记录当前禁用项的ID（通过ID匹配控制样式）

      deviceOptions: [],
      OrderList: [],

      selectedDevice: null,
      OrderNumber: "",
      currentOrder: null,
      selectMachine: null,
      operator_List: [],
      select_operator: null,
    };
  },
  methods: {
    GetOpperate() {
      this.operator_List = [];
      this.select_operator = null;

      var params = {
        machineId: this.selectedDevice.id
      }
      this.$axios
        .get("api/User/GetOpperate", { params })
        .then((response) => {
          if (response.data.data) {
            this.operator_List = response.data.data;
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },

    GetMachines() {
      this.$axios
        .get("api/User/GetMachines")
        .then((response) => {
          if (response.data.data) {
            this.selectedDevice = this.deviceOptions.find(p => p.id === Number(response.data.data.id))
            this.selectOrder(this.selectedDevice);
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },

    GetMachineId() { },

    BeginOrder() {
      if (this.currentOrder == null) {
        this.$Message.error("请选择一个订单！");
        return;
      }

      if (!this.select_operator.userId) {
        this.$Message.error("请选择操作工！");
        return;
      }
      var params = {
        ordernumber: this.currentOrder.orderNumber,
        OperatorUserId: this.select_operator.userId
      }
      this.$axiosgher
        .get("iotMdc/v1/MachineOrderSummary/OrderStart", { params })
        .then((response) => {
          this.$Message.success("操作成功！");
          this.currentOrder.orderStatus = response.data.orderStatus
        })
        .catch((error) => { })
        .finally(() => { });
    },

    EndOrder() {
      if (this.currentOrder == null) {
        this.$Message.error("请选择一个订单！");
        return;
      }
      if (!this.select_operator.userId) {
        this.$Message.error("请选择操作工！");
        return;
      }

      var params = {
        ordernumber: this.currentOrder.orderNumber,
        OperatorUserId: this.select_operator.userId
      }
      this.$axiosgher
        .get("iotMdc/v1/MachineOrderSummary/OrderEnd", { params })
        .then((response) => {
          this.$Message.success("操作成功！");
          this.currentOrder.orderStatus = response.data.orderStatus
        })
        .catch((error) => { })
        .finally(() => { });
    },

    PensionOrder() {
      if (this.currentOrder == null) {
        this.$Message.error("请选择一个订单！");
        return;
      }

      if (!this.select_operator.userId) {
        this.$Message.error("请选择操作工！");
        return;
      }
      var params = {
        ordernumber: this.currentOrder.orderNumber,
        OperatorUserId: this.select_operator.userId
      }
      this.$axiosgher
        .get("iotMdc/v1/MachineOrderSummary/OrderPension", { params })
        .then((response) => {
          this.$Message.success("操作成功！");
          this.currentOrder.orderStatus = response.data.orderStatus
        })
        .catch((error) => { })
        .finally(() => { });
    },

    orderSelect(e) {
      if (e == null) {
        return;
      }
      var params = {
        id: e.id
      }
      this.$axiosgher
        .get("iotMdc/v1/MachineOrderSummary/GetById", { params })
        .then((response) => {
          this.currentOrder.orderStatus = response.data.orderStatus
        })
        .catch((error) => { })
        .finally(() => { });
    },

    selectOrder(e) {
      this.selectMachine = e;
      var params = {
        device: e.machineName
      }

      this.currentOrder = null;
      this.GetOpperate();

      this.$axiosgher
        .get("iotMdc/v1/MachineOrderSummary/GetOrder", { params })
        .then((response) => {
          this.OrderList = response.data;
        })
        .catch((error) => { })
        .finally(() => { });
    },

    selectReason(reason) {

      if (this.selectMachine == null) {
        this.$Message.error("请选择一台设备！");
        return;
      }

      if (this.disabledReasonId === reason.id) return;

      this.selectedReason = reason.name;
      this.disabledReasonId = reason.id;


      var data = {
        Mid: this.selectMachine.daqMid,
        State: reason.value
      };

      this.$axiosgher
        .post("iotMdc/v1/MachineOrderSummary/AddDeviceStateStatistic", data)
        .then((response) => {
          this.$Message.success("操作成功！");
        })
        .catch((error) => { })
        .finally(() => { });
    },

    GetButtonList() {
      this.$axios
        .get("api/dictionary/GetButtonList")
        .then((response) => {
          if (response.data.ret === 1) {
            this.buttonList = response.data.data;  // 不修改原数据，仅使用ID做匹配
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },

    GetMachineList() {
      this.$axiosgher
        .get("iotMdc/v1/MachineOrderSummary/GetMachine")
        .then((response) => {
          this.deviceOptions = response.data;
          this.GetMachines();
        })
        .catch((error) => { })
        .finally(() => { });
    },
  },
  computed: {
    BegindisabledStatus() {
      if (this.currentOrder === null || !this.currentOrder) {
        return false;
      }
      if (this.currentOrder.orderStatus === 3) {
        return false;
      }
      if (this.currentOrder.orderStatus === 1 || this.currentOrder.orderStatus === 2) {
        return true;
      }
      return false;
    },
    EndindisabledStatus() {
      if (this.currentOrder === null || !this.currentOrder) {
        return false;
      }
      if (this.currentOrder.orderStatus === 1) {
        return false;
      }
      if (this.currentOrder.orderStatus === 2 || this.currentOrder.orderStatus === 3) {
        return true;
      }
      return false;
    },
    PensionindisabledStatus() {
      if (this.currentOrder === null || !this.currentOrder) {
        return false;
      }
      if (this.currentOrder.orderStatus === 1) {
        return false;
      }
      if (this.currentOrder.orderStatus === 2 || this.currentOrder.orderStatus === 3) {
        return true;
      }
      return false;
    }
  },
  async created() {
    this.GetButtonList();
    await this.GetMachineList();
  },
};
</script>

<style lang="less" scoped>
.shutdown-page {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding: 20px;
  box-sizing: border-box;
}

.content-container {
  display: flex;
  gap: 20px;
  height: calc(100vh - 40px);
}

.reason-item-bt {
  font-weight: bold;
  font-size: 25px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  font-family: "Microsoft YaHei", sans-serif;
  height: 90px;
  cursor: pointer;
  transition: all 0.3s ease;
}

/* 禁用状态纯样式控制：通过ID匹配添加该类 */
.reason-item-bt.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
  pointer-events: none;
  /* 阻止点击事件穿透 */
}

/* 选中状态样式 */
.reason-item-bt.active:not(.disabled) {
  background-color: #333;
  color: white;
  border-color: #333;
  font-weight: 500;
}

/* 悬停样式（非禁用时生效） */
.reason-item-bt:hover:not(.disabled) {
  background-color: #444;
  color: white;
  border-color: #444;
  transform: translateY(-2px);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
}

.reason-grid {
  flex: 3;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  background-color: white;
  padding: 20px;
  border-radius: 6px;
  overflow-y: auto;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.reason-item {
  width: 100%;
  height: 90px;
  padding: 15px 0;
  background-color: transparent;
  color: #333;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 16px;
  text-align: center;
  line-height: 60px;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    background-color: #444;
    color: white;
    border-color: #444;
    transform: translateY(-2px);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.15);
  }

  &.active {
    background-color: #333;
    color: white;
    border-color: #333;
    font-weight: 500;
  }
}

.device-info {
  flex: 1;
  background-color: white;
  padding: 25px;
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 25px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 10px;

  label {
    font-size: 15px;
    color: #050505;
    font-weight: bold;
    font-family: "Microsoft YaHei", sans-serif;
  }

  ::v-deep .ivu-select-large.ivu-select-single .ivu-select-selection {
    font-size: 20px !important;
    border-radius: 8px !important;
    height: 50px !important;
    display: flex !important;
    align-items: center !important;
  }

  ::v-deep .ivu-select-large .ivu-select-selection .ivu-select-selection-rendered {
    font-size: 20px !important;
    line-height: 50px !important;
    height: 100% !important;
    display: flex !important;
    align-items: center !important;
  }

  ::v-deep .ivu-select-large .ivu-select-selection .ivu-select-selected-value {
    font-size: 20px !important;
    line-height: 50px !important;
    height: 100% !important;
    display: flex !important;
    align-items: center !important;
    font-weight: bold !important;
  }

  ::v-deep .ivu-select-large.ivu-select-single .ivu-select-selection .ivu-select-placeholder {
    font-size: 15px !important;
    line-height: 50px !important;
    height: 100% !important;
    display: flex !important;
    align-items: center !important;
    color: #ad3b3b !important;
    font-weight: bold !important;
  }

  ::v-deep .ivu-select-dropdown {
    font-size: 18px !important;
  }

  ::v-deep .ivu-select-item {
    font-size: 18px !important;
    line-height: 1.5;
    padding: 12px 16px;
    min-height: 50px !important;
    display: flex;
    align-items: center;
    font-weight: bold !important;
  }

  ::v-deep .ivu-select-arrow {
    font-size: 18px !important;
  }

  ::v-deep .ivu-select-large .ivu-select-input {
    font-size: 20px !important;
    font-weight: bold !important;
    line-height: 50px !important;
  }
}

.order-btn-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 10px;
}

.order-btn {
  width: 100%;
  height: 100px;
  font-weight: bold;
  font-size: 20px !important;
  border-radius: 8px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-family: "Microsoft YaHei", sans-serif;
  border: none;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
}

::v-deep .order-btn {
  font-size: 20px !important;
}

.begin-btn {
  background-color: #1e1e1c;
  border-color: #52c41a;
  color: white;

  &:hover:not(:disabled) {
    background-color: #b6c842;
    border-color: #73d13d;
  }
}

.end-btn {
  background-color: #1e1e1c;
  border-color: #ff4d4f;
  color: white;

  &:hover:not(:disabled) {
    background-color: #b6c842;
    border-color: #ff7875;
  }
}

.pause-btn {
  background-color: #1e1e1c;
  border-color: #faad14;
  color: white;

  &:hover:not(:disabled) {
    background-color: #b6c842;
    border-color: #ffc53d;
  }
}

.order-btn .ivu-icon {
  font-size: 24px;
}
</style>