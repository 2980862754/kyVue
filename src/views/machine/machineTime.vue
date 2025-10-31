<template>
  <div class="page" style="position: relative;">
    <div style="width: 100%; height: 100%;position: absolute;  padding:0 50px; top: 50%;
    left: 50%;
    transform: translate(-50%, -50%); /* 同时垂直和水平居中 */">
      <Calendar>
        <template #month="{ date, data }">
          <div>
            <Badge status="warning" text="工作日" v-if="data.day === '2025-05-20'" />

            <Badge status="success" text="非工作日" v-if="data.day === '2025-05-21'" />

          </div>
        </template>
      </Calendar>
    </div>

  </div>
</template>
<script>
export default {
  data() {
    return {
      value: '2025-05-20',

    }
  }
}
</script>

<style lang="less" scoped>
/deep/ .ivu-calendar-table-day-current {
  .ivu-calendar-table-day-title {
    color: #fff;
  }

  .ivu-calendar-table-day-slot {

    .ivu-badge-status-text {
      color: #fff;
    }
  }
}

// /deep/ .ivu-calendar-table-day-current{
//   background-color: #F0FAFF;
// }

// /deep/ td:hover{
//   background-color: #F0FAFF !important;
// }</style>
