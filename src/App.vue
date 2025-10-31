<template>
  <div id="app">
    <router-view style=""></router-view>
  </div>
</template>

<script>


export default {
  name: "App",
  components: {},
  async created() {
    document.title = "后台管理";
    var router = this.$getCache("router");

    this.$getCache("router", router, 0);


  },

};
</script>



<style lang="less">
/* 保持原有的样式代码 */
html,
body {
  width: 100%;
  height: 100%;
  font-size: 12px;

  // padding-bottom: 50px;
}

.filter {
  float: left;
  margin-top: 15px;
  margin-left: 20px;

  width: 220px;
  height: 90%;

  display: flex;
  align-items: center;
  justify-content: center;

  label {
    width: 120px;
    text-align: right;

    font-size: 12px;
  }

  Input {
    width: 140px;
  }

}

.seach_button {
  height: 90%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 15px;
  margin-left: 20px;

  Button {
    margin-left: 20px;
  }

}

.filterTime {
  float: left;
  margin-left: 20px;

  width: auto;
  height: 90%;
  margin-top: 15px;
  display: flex;
  align-items: center;
  justify-content: center;

  label {
    width: 120px;
    text-align: right;
    font-size: 12px;
  }

  Input {
    width: 200px;
  }


}

#app {
  width: 100%;
  height: 100%;

  /* background-color:red; */
}








.modal-body {
  height: 400px;
}

.page_fy {
  // margin-bottom: 200upx;
  //  height: 80px;
  float: right;
  // width: 100%;

  margin: 20px;
  margin-top: 10px;
  overflow: hidden;

  margin-bottom: 35px;

  // padding-top: 20px;
  // padding-right: 20px;
  .pages {
    float: right;



  }


}

/* 当屏幕宽度小于 800px 时 */
@media (max-height: 800px) {
  .page_fy {
    height: 50px;
  }
}


label {
  i {
    color: red;
    margin-right: 5px;
  }
}

.filter-button {
  float: left;
  margin-left: 20px;
  width: 400px;
  height: 100%;
  display: flex;
  align-items: center;


  /* 在垂直方向上居中 */
  Button {
    margin-right: 30px;

  }
}

* {
  box-sizing: border-box;
}

* button {
  border-radius: 0px;
}


// ::-webkit-scrollbar {
//   width: 0; /* 隐藏滚动条宽度 */
//   background: transparent; /* 背景透明 */
// }

.ivu-btn:hover {
  //  color: #57a3f3 !important; 
  //  background-color: #fff !important;
  //  border-color: #57a3f3 !important; 

  //  color: none !important; 
  //  background-color: none !important;
  //  border-color: none !important; 
}
</style>