<template>
  <div class="page">
    <div class="page-left">
      <div class="page-left-titie page-titie">欢迎回来</div>
      <div class="page-left-body">
        <div class="page-left-body-left">
          <img src="img/staging.bac6e2f2.png" alt="" />
        </div>

        <div class="page-left-body-center">
          <div class="page-left-body-center-item">
            <label class="label1" for=""
              >Hi 【{{ username }}】，{{ greeting }}</label
            >
            <!-- <label class="label1" for="">Hi 管理员【123】，晚上好</label> -->
          </div>

          <div class="page-left-body-center-item">
            <label class="label2" for="">当前模块：{{ CurrentPage1 }}</label>
          </div>

          <div class="page-left-body-center-item">
            <label class="label3" for="">本次登陆时间：{{ LoginTime }}</label>
          </div>

          <div class="page-left-body-center-item" style="height: 35px">
            <label class="label4" for="">帮助引导</label>
          </div>

          <div class="page-left-body-center-item">
            <label class="label5" for="">
              暂无帮助指引，请联系管理员添加！</label
            >
          </div>
        </div>
      </div>
    </div>
    <div class="page-right">
      <div class="page-right-titie page-titie">
        快捷入口

        <Dropdown style="float: right; margin-right: 15px; margin-top: 5px">
          <Icon
            class="ios_more"
            type="ios-more"
            style="color: #a4acbd; font-size: 28px; cursor: pointer"
          />

          <template #list>
            <DropdownMenu>
              <DropdownItem @click="ShortCutMenuEdite"
                >编辑快捷入口</DropdownItem
              >
            </DropdownMenu>
          </template>
        </Dropdown>
      </div>

      <div class="page-right-body">
        <div
          class="page-right-body-item"
          v-for="(item, index) in MenuButton"
          :key="index"
        >
          <div @click="Menubutton(item)" class="page-right-body-items">
            {{ item.title }}
          </div>
        </div>

        <div class="page-right-body-center" v-show="MenuButton.length == 0">
          <img
            src="../img/Checkimg.png"
            style="width: 120px; height: 130px"
            alt=""
          />
          <label for="">暂无数据，点击添加</label>
          <Button @click="ShortCutMenuEdite">添加</Button>
        </div>
      </div>
    </div>

    <Modal v-model="modal" :title="modal_title" :loading="loading" :width="800">
      <div class="modal-body">
        <div class="modal-body-Left">
          <div
            class="modal-body-Left-item"
            v-for="(menu, menuIndex) in userShorts"
            :key="menuIndex"
          >
            <div class="modal-body-Left-item-tilte">{{ menu.menuName }}</div>
            <div class="modal-body-Left-item-items">
              <CheckboxGroup v-model="menu.selectName">
                <Checkbox
                  v-for="(button, buttonIndex) in menu.checkButtonNames"
                  :key="buttonIndex"
                  :label="button.checkName"
                  :value="button.select"
                  @change="handleCheckboxClick(button)"
                ></Checkbox>
              </CheckboxGroup>
            </div>
          </div>
        </div>
        <div class="modal-body-Right">
          <div class="modal-body-Right-top">
            <label for=""> 当前展示数据 </label>
            <label style="float: right" for="">个</label>
            <label class="sum_label" for="">/16</label>
            <label class="select_label" for="">{{
              this.ShowMenuData.length
            }}</label>
            <label class="yixuan" for=""> 已选</label>
          </div>

          <div class="modal-body-Right-body">
            <div class="modal-body-Right-body-title">已选菜单</div>
            <div class="modal-body-Right-body-center">
              <div
                class="modal-body-Right-body-center-item"
                v-for="items in ShowMenuData"
                :key="items.id"
              >
                {{ items.checkName }}
              </div>

              <div class="zanwu" v-if="ShowMenuData.length == 0" for="">
                暂无数据
              </div>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>

        <Button type="primary" @click="Edite_Button" :loading="add_button"
          >保存</Button
        >
      </template>
    </Modal>
  </div>
</template>

<script>
import { CheckboxGroup } from "view-ui-plus";

export default {
  data() {
    return {
      modal: false,
      modal_title: "编辑快捷入口",
      add_button: false, //按钮防抖
      userShorts: [], //快捷菜单栏数据
      ShowMenuData: [], //右边展示菜单的数据
      MenuButton: [],
      username: this.$getCache("username"), //用户名称
      greeting: ((h) =>
        h < 6 ? "凌晨好" : h < 12 ? "早上好" : h < 18 ? "下午好" : "晚上好")(
        new Date().getHours()
      ), //早上好 晚上好的问候
      LoginTime: this.$getCache("LoginTime"), //登录时间
      CurrentPage1:
        this.$getCache("CurrentPage1") == null
          ? "暂无选择模块"
          : this.$getCache("CurrentPage1"), //模块
    };
  },
  props: {
    parentMethod: {
      type: Function,
      required: true,
    },
  },

  mounted() {},
  created() {
    this.Button_Init();
  },

  methods: {
    ShortCutMenuEdite() {
      this.ShortCutInit();
    },
    ShortCutInit() {
      this.tableloading = true;
      this.ShowMenuData = [];
      this.$axios
        .get("api/Home/GetShortcutMenuList")
        .then((response) => {
          if (response.data.ret === 1) {
            this.userShorts = response.data.data.userShorts;
            //以下操作是为了计算已选的列表 ----
            let flatArray = [];
            this.userShorts.forEach((p) => {
              var selectMenuFiltering = p.checkButtonNames.filter(
                (p) => p.select
              );
              if (selectMenuFiltering.length > 0) {
                flatArray = flatArray.concat(selectMenuFiltering);
              }
            });
            this.ShowMenuData = flatArray;
            //-----
            this.modal = true;
          }
        })
        .catch((error) => {})
        .finally(() => {});
    },
    handleCheckboxClick(button) {
      var result = this.ShowMenuData.filter((p) => p.id == button.id);
      if (result.length <= 0) {
        this.ShowMenuData.push(button);
      } else {
        this.ShowMenuData = this.ShowMenuData.filter((p) => p.id != button.id);
      }

      console.log(this.ShowMenuData);
    },
    Button_Init() {
      this.MenuButton = [];
      this.$axios
        .get("api/Home/SeachShortMenu")
        .then((response) => {
          if (response.data.ret === 1) {
            this.MenuButton = response.data.data;
          }
        })
        .catch((error) => {})
        .finally(() => {});
    },

    Edite_Button() {
      var paremt = {
        pageid: this.ShowMenuData.map((p) => p.id).join(","),
      };

      this.$axios
        .get("api/Home/EditeShortMenu", {
          params: paremt,
        })
        .then((response) => {
          if (response.data.ret === 1) {
            this.$Message.success("操作成功！");

            this.MenuButton = response.data.data;
            this.Button_Init();
          }
        })
        .catch((error) => {})
        .finally(() => {
          this.modal = false;
          this.add_button = false;
        });
    },
    Menubutton(item) {
      // alert(JSON.stringify(item));
      this.parentMethod(item.path); //这个方法是跳转页面的
    },
  },
};
</script>

<style lang="less" scoped>
.page {
  .page-titie {
    width: 100%;
    border-bottom: 1px solid #e8eaec;
    height: 50px;
    font-size: 16px;
    line-height: 50px;

    color: rgb(38, 38, 38);
    font-weight: 400;
    padding-left: 20px;
  }

  .page-left {
    width: 74%;
    height: 100%;
    background-color: #ffffff;
    border: 1px solid #e8eaec;
    float: left;
    // min-width: 50%;

    .page-left-body {
      width: 100%;
      height: 90%;

      position: relative;
      display: flex;
      justify-content: center;
      /* 水平居中 */
      align-items: center;

      /* 垂直居中 */
      .page-left-body-left {
        width: 600px;
        margin-right: 10px;

        img {
          float: right;
        }
      }

      .page-left-body-center {
        width: 516.3px;
        // background-color: red;
        height: 258px;

        .page-left-body-center-item {
          width: 100%;
          height: 50px;
          // background-color: blue;

          .label1 {
            line-height: 50px;
            font-size: 24px;
            font-weight: 400;
            color: #262626;
          }

          .label2 {
            line-height: 50px;

            color: #515a6e;
            font-size: 20px;
            margin-top: 24px;
          }

          .label3 {
            line-height: 24px;

            color: #bfbfbf;
            font-size: 16px;
          }

          .label4 {
            line-height: 24px;

            color: #262626;
            font-size: 20px;
          }

          .label5 {
            color: #bfbfbf;
            font-size: 14px;
            margin-left: 6px;
          }
        }
      }
    }
  }

  label {
    white-space: nowrap;
    /* 不换行 */
    overflow: hidden;
    /* 溢出部分隐藏 */
    text-overflow: ellipsis;
    /* 使用省略号代替溢出部分 */
  }

  .page-right {
    margin-left: 1%;
    width: 25%;
    border: 1px solid #e8eaec;
    height: 100%;
    background-color: #ffffff;
    float: left;
    // min-width: 50%;

    .page-right-body {
      width: 100%;
      height: 90%;
      padding: 20px;
      padding-top: 13px;
      padding-bottom: 0px;
      overflow: auto;
      position: relative;

      .page-right-body-center {
        width: 245px;
        height: 300px;
        position: absolute;
        top: 42%;
        left: 44%;
        transform: translate(-40%, -50%);
        // background-color: red;

        img {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }

        label {
          position: absolute;
          top: 77%;
          left: 54%;
          transform: translate(-50%, -50%);
          color: rgb(140, 140, 140);
          font-size: 16px;
          width: 100%;
          text-align: center;
        }

        Button {
          position: absolute;
          top: 90%;
          left: 54%;
          transform: translate(-50%, -50%);
          width: 60px;
          height: 40px;
          border: 1px solid #57a3f3;
          color: #57a3f3;
        }
      }

      .page-right-body-center:hover {
        // cursor: pointer;
      }

      // background-color: red;
      .page-right-body-item {
        float: left;
        width: 50%;
        height: 10%;
        // background-color: red;
        // margin-right: 3%;
        display: flex;
        justify-content: center;
        /* 水平居中 */
        align-items: center;

      }
    }
  }
}

.modal-body {
  height: 400px;
  width: 100%;

  .modal-body-Left {
    float: left;
    width: 440px;
    height: 100%;
    overflow-y: auto;
    position: relative;

    .modal-body-Left-item {
      margin-bottom: 20px;

      .modal-body-Left-item-tilte {
        width: 100%;
        margin-bottom: 15px;
        color: rgb(38, 38, 38);
        font-size: 15px;
      }

      .modal-body-Left-item-items {
        width: 100%;
        margin-bottom: 20px;
      }
    }
  }

  .modal-body-Right {
    float: left;
    width: 300px;
    height: 100%;

    // background-color: red;
    .modal-body-Right-top {
      height: 50px;
      width: 90%;
      float: right;

      label {
        line-height: 50px;
        color: rgb(38, 38, 38);
        font-size: 16px;
      }

      .yixuan {
        float: right;
        margin-right: 10px;
      }

      .select_label {
        float: right;
        color: rgb(45, 140, 240);
      }

      .sum_label {
        float: right;
        margin-right: 5px;
      }
    }

    .modal-body-Right-body {
      width: 90%;
      float: right;
      height: 350px;

      // background-color: red;
      .modal-body-Right-body-title {
        width: 100%;
        height: 35px;
        background-color: #f8f8f9;
        color: #515a6e;
        font-size: 12px;
        line-height: 35px;
        padding-left: 10px;
        font-weight: 700;
        border-bottom: 1px solid #e8eaec;
      }

      .modal-body-Right-body-center {
        width: 100%;
        height: 315px;
        overflow-y: auto;
        position: relative;

        .modal-body-Right-body-center-item {
          width: 100%;
          height: 45px;
          line-height: 45px;
          padding-left: 10px;
          border-bottom: 1px solid #e8eaec;
        }

        .zanwu {
          width: 100%;
          text-align: center;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
      }
    }
  }

  ::-webkit-scrollbar {
    width: 12px;
  }
}
</style>