<template>
  <div class="page">
    <div class="bodys">
      <div class="bodys-line">
        <div class="bodys-line-items" v-for="(item, index) in 4" :key="index">
          <div class="item">
            <div class="item-span">M4100</div>
          </div>
        </div>

        <div class="bodys-line-items">
          <div class="item half  ">
            <div class="item-span">M4200</div>
          </div>

          <div class="item half ">
            <div class="item-span">M4200</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      buttonBActive: false,
    };
  },
  methods: {
    changeButtonBStyle() {
      // 在这里修改按钮B的样式状态
      this.buttonBActive = !this.buttonBActive;
    },
  },
};
</script>

<style  lang="less" scoped >
.page {
  width: 100%;
  height: 100%;
}
.bodys {
  width: 100%;
  // background-color: red;
  min-height: 500px;
  .bodys-line {
    .bodys-line-items {
      width: 80px;
      height: 60px;
      float: left;

      margin-right: 20px;

      .item {
        // flex: 1;
        width: 100%;
        height: 100%;
        border: 8px solid #3a6bb6;
        // padding: 8px;
      }
      .item-span {
        color: white;
        background-color: #1c3254;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
      }
      .half{
        height: 50%;

     
        
     
      }
      .border-bottom{
        border-bottom: 4px solid #3a6bb6;

      }

    }
  }
}
</style>
