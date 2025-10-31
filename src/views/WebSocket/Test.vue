<template>
  <div class="kbs">
    <div class="rlkb">
      <!-- 表格头部 -->
      <div class="table-header">
        <div class="header-cell" v-for="header in headers" :key="header">
          {{ header }}
        </div>
      </div>

      <!-- 表格数据 -->
      <div class="table-body">
        <div class="table-row" v-for="(row, index) in tableData" :key="index">
          <div class="table-cell">{{ row.index }}</div>
          <div class="table-cell">{{ row.deviceName }}</div>
          <div class="table-cell">{{ row.materialName }}</div>
          <div class="table-cell">{{ row.deliveryType }}</div>
          <div class="table-cell">{{ row.inspectionFrequency }}</div>
          <div class="table-cell">{{ row.totalInspections }}</div>
          <div class="table-cell">{{ row.completedInspections }}</div>
          <div class="table-cell remaining-time green-cell">
            {{ row.remainingTime }}:00
          </div>
          <div class="table-cell">{{ row.nextInspectionTime }}</div>
          <div class="table-cell material-status"
            :class="{ 'red-cell': row.materialStatus === '禁止下料', 'green-cell': row.materialStatus === '允许下料', 'yellow-cell': row.materialStatus === '让步放行' }">
            {{ row.materialStatus }}
          </div>
          <div class="table-cell">{{ row.remarks }}</div>
        </div>
      </div>
    </div>

    <div class="rlkb" >
      <!-- 表格头部 -->
      <div class="table-header">
        <div class="header-cell header-cell-white" v-for="header in headers2" :key="header">
          {{ header }}
        </div>
      </div>

      <!-- 表格数据 -->
      <div class="table-body">
        <div class="table-row" v-for="(row, index) in tableData" :key="index">
          <div class="table-cell">{{ row.index }}</div>
          <div class="table-cell">{{ row.deviceName }}</div>
          <div class="table-cell">{{ row.materialName }}</div>
          <div class="table-cell">{{ row.deliveryType }}</div>
          <div class="table-cell">{{ row.inspectionFrequency }}</div>
          <div class="table-cell">{{ row.totalInspections }}</div>
          <div class="table-cell">{{ row.completedInspections }}</div>
    
          <div class="table-cell">{{ row.nextInspectionTime }}</div>
          <div class="table-cell">{{ row.nextInspectionTime }}</div>
          <div class="table-cell " :class="{'green-cell-lattice' : row.CheckStatus==1}"  >{{ row.CheckStatus == 1 ? "ok" : "-" }}</div>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
export default {
  data() {
    return {
      headers: [
        "序号",
        "设备名称",
        "物料名称",
        "送检类型",
        "检验频率（次/班）",
        "应检总数（当前班次）",
        "已检总数（当前班次）",
        "剩余检验时间有效期",
        "下轮检验时间",
        "下料状态",
        "备注",
      ],

      headers2: [
        "序号",
        "设备名称",
        "物料名称",
        "送检类型",
        "检验频率（次/班）",
        "应检总数（当前班次）",
        "已检总数（当前班次）",

        "下轮检验时间",
        "下料状态",
        "检验结果",
      ],
      tableData: [
        {
          index: 1,
          deviceName: "AWZ-RTM-2001",
          materialName: "AW-1",
          deliveryType: "铝液",
          inspectionFrequency: 1,
          totalInspections: 1,
          completedInspections: 0,
          remainingTime: 4.5,
          nextInspectionTime: "2024-11-11 17:09:00",
          materialStatus: "禁止下料",
          remarks: "/",
          CheckStatus: 0,
        },
        {
          index: 2,
          deviceName: "AWZ-RTM-301",
          materialName: "AW-4",
          deliveryType: "铝液",
          inspectionFrequency: 4,
          totalInspections: 3,
          completedInspections: 3,
          remainingTime: 4.5,
          nextInspectionTime: "2024-11-11 17:09:00",
          materialStatus: "允许下料",
          remarks: "/",
          CheckStatus: 1,
        },
        {
          index: 3,
          deviceName: "AWZ-RTM-501",
          materialName: "AW-2",
          deliveryType: "铝液",
          inspectionFrequency: 4,
          totalInspections: 3,
          completedInspections: 2,
          remainingTime: 0.1,
          nextInspectionTime: "2024-11-11 17:09:00",
          materialStatus: "让步放行",
          remarks: "中转包调整",
          CheckStatus: 1,
        }

      ],
    };
  },
};
</script>

<style scoped>
html,
body {
  height: 100%;


}

.header-cell-white{
  background-color: #2A3B55;
  /* background-color: #9AADFF; */
  
}
.kbs {
  width: 100%;
  /* height: 700px; */
  height: 100%;
  background-color: #122141;
  /* background-color: #202a44; */
  /* background-color: red; */
}

.rlkb {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 45%;
  color: #fff;
  font-size: 1vw;
  /* 自适应字体大小 */
  background-color: #202a44;
  margin-bottom: 20px;
}

.table-header {
  display: flex;
  font-weight: bold;
  background-color: #2a3b55;
}

.header-cell {
  flex: 1;
  text-align: center;
  padding: 0.8vw;
  /* 自适应间距 */
  border: 1px solid #404b69;
  display: flex;
  align-items: center;
  justify-content: center;
}

.table-body {
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  /* 允许垂直滚动 */
  max-height: 80%;
  /* 根据屏幕高度调整 */
}

.table-row {
  display: flex;
  border-bottom: 1px solid #404b69;
}

.table-cell {
  flex: 1;
  text-align: center;
  padding: 0.8vw;
  display: flex;
  align-items: center;
  /* 垂直居中 */
  justify-content: center;
  /* 水平居中 */
  word-wrap: break-word;
  /* 单词换行 */
  word-break: break-all;
  /* 防止超出 */
}

.green-cell {
  background-color: #53a653;
}
.green-cell-lattice{
  background-color: #53a653;
}

.yellow-cell {
  background-color: #f1c40f;
}



.red-cell {
  background-color: #e74c3c;
}

.material-status {
  font-weight: bold;
  color: #fff;
}

/* 针对大屏的字体适配 */
@media (min-width: 1920px) {
  .rlkb {
    font-size: 1.2vw;
  }

  .header-cell,
  .table-cell {
    padding: 1vw;
  }
}

/* 针对小屏幕的适配 */
@media (max-width: 1366px) {
  .rlkb {
    font-size: 0.8vw;
  }

  .header-cell,
  .table-cell {
    padding: 0.5vw;
  }
}
</style>