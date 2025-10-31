<template>
  <div class="layout">
    <Sider class="Sider" :style="{ position: 'fixed', height: '100vh', left: 0, overflow: 'auto' }" hide-trigger
      collapsible :collapsed-width="78" v-model="isCollapsed">
      <!--  :open-names 父菜单绑定的属性  active-name 子菜单绑定的 默认选择项 -->
      <div class="Menu-top">
        <div class="Menu-top-center">
          <!-- <div for="">货柜管理系统</div> -->
          <!-- <div for="">货柜管理系统</div> -->
        </div>
      </div>

      <Menu ref="myMenu" class="Menu" :active-name="select_menu" :open-names="menu" theme="dark" width="auto"
        @on-select="handleMenuSelect" @on-open-change="handleMenuOpenChange">
        <template v-for="menuItem in menuItems" :key="menuItem.present">
          <Submenu :name="menuItem.present" class="MenuItem">
            <!-- 图标 -->
            <template #title>
              <!-- <Icon :type="menuItem.icon"></Icon> -->

              <div class="MenuTop">
                <Icon class="MenuTop-Icon" :type="menuItem.icon"></Icon>
                <img v-if="menuItem.icon == ''" class="MenuImg" :src="baseurl + menuItem.img_url" />
                <span v-if="!isCollapsed">{{ menuItem.title }}</span>
              </div>
            </template>
            <!-- 子项 -->
            <MenuItem v-for="childItem in menuItem.children" :name="childItem.present" :path="childItem.path"
              :key="childItem.present" @click="() => handleItemClick(childItem.path)">
            {{ childItem.title }}
            </MenuItem>
          </Submenu>
        </template>
      </Menu>
    </Sider>
    <Layout :style="{
      marginLeft: isCollapsed ? '78px' : '200px',
      transition: 'margin .2s ease',
    }" style="height: 100%">
      <div style="
          width: 100%;
          background: #fff;
          padding: 0;
          float: left;
          height: 80px;
        ">
        <!-- 图标样式 -->

        <div class="head-top">
          <!-- 收缩 -->
          <div class="top">
            <Icon @click="scollclick" :class="rotateIcon" style="
                margin-left: 5px;
                float: left;
                transition: transform 0.1s ease; /* 添加过渡效果 */
              " type="md-menu" size="24" :style="{ transform: `rotate(${rotation}deg)` }">
            </Icon>

            <!-- 面包屑 -->

            <Breadcrumb style="margin-left: 15px; font-size: 14px">
              <BreadcrumbItem>{{ CurrentPage1 }}</BreadcrumbItem>
              <BreadcrumbItem v-if="CurrentPage2 !== null">{{
                CurrentPage2
              }}</BreadcrumbItem>
              <BreadcrumbItem v-if="CurrentPage3 !== null">{{
                CurrentPage3
              }}</BreadcrumbItem>
            </Breadcrumb>

            <div class="top-right">
              <div class="top-right-item" style="margin-right: 13px">
                <Dropdown>
                  <Badge>
                    <Avatar style="width: 30px; height: 30px" :src="baseurl + imgurl" />
                  </Badge>

                  <Icon :size="18" type="md-arrow-dropdown"></Icon>
                  <label for="" style="color: #515a6e">{{ username }}</label>

                  <template #list>
                    <DropdownMenu>
                      <DropdownItem @click="modal = true">修改密码</DropdownItem>
                      <DropdownItem @click="quit">退出登录</DropdownItem>
                    </DropdownMenu>
                  </template>
                </Dropdown>
              </div>

              <div class="top-right-item" style="margin-right: 13px">
                <Dropdown>
                  <a href="javascript:void(0)" style="color: rgb(81, 90, 110)">
                    模块目录
                    <Icon type="ios-arrow-down"></Icon>
                  </a>
                  <template #list>
                    <DropdownItem v-for="item in menuItems_catalogue" :key="item.id"
                      @click="moduleDirectory_click(item)">{{ item.name }}</DropdownItem>
                  </template>
                </Dropdown>
              </div>
            </div>
          </div>
        </div>

        <div class="bottom">
          <!-- 左箭头 -->
          <div class="bottom-icon" @click="tagLeftArrowClickEvent">
            <Icon type="ios-arrow-back" size="20" />
          </div>

          <!-- 中间的  Tag标签 -->
          <div class="bottom-list" ref="bottomList">
            <div v-for="(tag, index) in Tag" :key="index" class="bottom-list-item" @click="scrollToTag(index)">
              <div class="bottom-list-items">
                <div class="bottom-list-item-left">
                  <div class="bottom-list-item-left-yq" v-if="tag.select"></div>
                  <div class="bottom-list-item-left-yqb" v-if="!tag.select"></div>
                </div>
                <div class="bottom-list-item-right" @click="tagOnclick(tag.path)">
                  {{ tag.name }}
                </div>
                <div class="bottom-list-item-close" v-if="tag.index != 1">
                  <Icon class="close" type="ios-close" size="24" @click="tagClosureEvent(tag)" />
                </div>
              </div>
            </div>
          </div>
          <!-- 右箭头 -->
          <div class="bottom-icon" style="float: right" @click="tagRighttArrowClickEvent">
            <Icon type="ios-arrow-forward" size="15" />
          </div>
          <!-- 关闭按钮 -->
          <div class="bottom-icon" style="float: right" @click="tagclear">
            <Icon type="ios-close-circle" size="20" />
          </div>
        </div>
      </div>

      <!-- Content百分百是页面大小   -->
      <Content style="height: 100%" class="views">
        <div style="height: 100%">
          <transition name="fade">
            <router-view v-slot="{ Component }">
              <component :parentMethod="RouterPath" :is="Component" style="width: 100%; height: 100%" />
            </router-view>
          </transition>
        </div>
      </Content>
    </Layout>

    <Modal v-model="modal" title="修改密码" :loading="loading" :width="400">
      <div class="modal-body">
        <div class="modal-body-right-line">
          <div class="modal-filter">
            <label for=""><i>*</i>请输入原密码：</label>
            <Input v-model="UserPassWord.originalPassword" type="password" password placeholder=""></Input>
          </div>

          <div class="modal-filter">
            <label for=""><i>*</i>修改后的密码：</label>
            <Input v-model="UserPassWord.newPassword" style="" type="password" password placeholder=""></Input>
          </div>

          <div class="modal-filter">
            <label for=""><i>*</i>再次输入密码：</label>
            <Input v-model="UserPassWord.confirmPasswordAgain" type="password" password placeholder=""></Input>
          </div>
        </div>
      </div>

      <template #footer>
        <Button @click="this.modal = false">取消</Button>

        <Button type="primary" :loading="model_button" @click="modal_save">保存</Button>
      </template>
    </Modal>
  </div>
</template>

<script>
import { watch } from "vue";
import { CellGroup, Menu } from "view-ui-plus";
import router from "@/routers";
// import { ref, onMounted } from 'vue';
export default {
  data() {
    return {
      baseurl: this.$axios.defaults.baseURL,
      isCollapsed: false,
      select_menu: "", //当前选择的
      menu: [], //这是展开的子项
      menuItems: [], //当前导航栏数据
      rotation: 0, //收缩按钮
      Tag: this.$getCache("Tag"), //tag标签对象
      CurrentPage1: this.$getCache("CurrentPage1"),
      CurrentPage2: this.$getCache("CurrentPage2"),
      CurrentPage3: this.$getCache("CurrentPage3"),
      username: this.$getCache("username"),
      imgurl: this.$getCache("imgurl"),
      modal: false,
      model_button: false, //保存事件 防抖按钮

      allMenuItems: [], //用户所有菜单
      currentLevel1Menu:
        this.$getCache("currentLevel1Menu") == null
          ? 0
          : this.$getCache("currentLevel1Menu"), //当前一级菜单号
      menuItems_catalogue: [],
      UserPassWord: {
        newPassword: "", //新密码
        originalPassword: "", //原密码
        confirmPasswordAgain: "", //再次确认密码
      },
    };
  },
  created() {
    // 初始化Tag
    if (this.Tag == null) {
      this.Tag = [];
      var tag = {
        name: "工作台",
        path: "/Home",
        select: true,
        index: 1,
      };
      this.Tag.push(tag);
      document.title = tag.name;
    }

    // alert(this.currentLevel1Menu);
  },
  watch: {
    select_menu(newValue, oldValue) {
      // this.executeNextTick();
    },
    menu(newValue, oldValue) {
      // this.executeNextTick();
      // if (newValue !== oldValue) {
      // }
    },
    menuItems(newValue, oldValue) {
      // if (newValue !== oldValue) {
      //   this.executeNextTick();
      // }
    },
    currentLevel1Menu(newValue, oldValue) {
      if (newValue !== oldValue) {
        this.$setCache("currentLevel1Menu", this.currentLevel1Menu, 0);
      }
    },
    Tag(newValue, oldValue) {
      if (newValue !== oldValue) {
        if (newValue != []) {
          var path = null;
          var name = "";
          newValue.forEach((p) => {
            if (p.select) {
              path = p.path;
              name = p.name;
            }
          });

          if (path == "/Home") {
            document.title = name;
            this.CurrentPage3 = null;
            // this.CurrentPage2 = null;
            // this.CurrentPage1 = null;
            // this.select_menu = null;
            // this.$setCache("CurrentPage1", this.CurrentPage1, 30);
            // this.$setCache("CurrentPage2", this.CurrentPage2, 30);

            this.$setCache("CurrentPage3", this.CurrentPage3, 0);
            this.$setCache("Tag", this.Tag, 0);
            return;
          }

          var menu = this.findParent(this.allMenuItems, path);
          var select = this.findObjectByPath(this.allMenuItems, path);
          this.CurrentPage3 = name;
          this.CurrentPage2 = menu.title;
          this.CurrentPage1 = select.one_title;
          this.select_menu = select.present;

          this.$setCache("CurrentPage1", this.CurrentPage1, 0);
          this.$setCache("CurrentPage2", this.CurrentPage2, 0);
          this.$setCache("CurrentPage3", this.CurrentPage3, 0);
          document.title = name;
          this.$setCache("Tag", this.Tag, 0);
        } else {
          this.$setCache("Tag", this.Tag, 0);
        }
        // alert(JSON.stringify(this.Tag));
      }
    },
  },
  mounted() {
    this.moduleDirectoryInitialization();
  },
  methods: {
    //修改密码的保存事件
    modal_save() {
      if (
        this.UserPassWord.newPassword == "" ||
        this.UserPassWord.confirmPasswordAgain == "" ||
        this.UserPassWord.newPassword == ""
      ) {
        this.$Message.error("必选项不能为空！");
        return;
      }

      if (
        this.UserPassWord.newPassword != this.UserPassWord.confirmPasswordAgain
      ) {
        this.$Message.error("两次输入的密码不一致！");
        return;
      }

      this.model_button = true;
      var params = { ...this.UserPassWord };

      this.$axios
        .get("api/User/UpdatePassWord", { params })
        .then((response) => {
          if (response.data.data) {
            this.$Message.success("保存成功!");
          }
        })
        .catch((error) => {
          // 处理错误
        })
        .finally(() => {
          this.model_button = false;
        });
    },

    // 收缩的点击按钮
    scollclick() {
      var app = this;

      app.$data.isCollapsed = !app.$data.isCollapsed;

      //以下是把下拉显示给关闭
      const elements = document.querySelectorAll(".ivu-icon-ios-arrow-down"); //这个是下拉标的那个元素
      // console.log(elements);
      elements.forEach((element) => {
        if (element.style.visibility == "hidden") {
          element.style.visibility = "visible";
          app.$data.rotation = 0;
        } else {
          element.style.visibility = "hidden";
          app.$data.rotation = 90;
          app.$data.menu = [];

          app.$nextTick(() => {
            this.$refs.myMenu.updateOpened();
          });
        }
      });
    },
    // 展开父级
    expandMenu(menu, path) {
      this.menu = menu;

      this.$nextTick(() => {
        this.$refs.myMenu.updateOpened();
        // 去除样式
        const submenuTitles = document.querySelectorAll(
          ".ivu-menu-submenu-title"
        );
        if (submenuTitles) {
          submenuTitles.forEach((submenuTitle) => {
            submenuTitle.style.backgroundColor = "transparent";
          });
        }
        this.select_menu = path;
        //去除样式结束
      });
    },
    // 导航栏点击事件
    handleItemClick(path) {
      // alert(path);
      // var vute = this.findObjectByPath(this.allMenuItems, path);
      // if (vute != null) {

      // }

      // this.$addlatelyrouter(path);

      // this.$router.push({ path: path });
      // this.UpdataTageData(path);
      this.RouterPath(path);
    },

    // 菜单子项点击事件
    handleMenuSelect(data) { },
    handleMenuItemSelect(data) { },
    handleMenuOpenChange() {
      var app = this;
      if (app.$data.isCollapsed) {
        app.$data.isCollapsed = false;

        //以下是把下拉显示给关闭
        const elements = document.querySelectorAll(".ivu-icon-ios-arrow-down"); //这个是下拉标的那个元素
        // console.log(elements);
        elements.forEach((element) => {
          if (element.style.visibility == "hidden") {
            element.style.visibility = "visible";
            app.$data.rotation = 0;
          } else {
            element.style.visibility = "hidden";
            app.$data.rotation = 90;
            app.$data.menu = [];

            app.$nextTick(() => {
              this.$refs.myMenu.updateOpened();
            });
          }
        });
      }

      // 以下代码是 设置 个别元素样式
      const submenuTitles = document.querySelectorAll(
        ".ivu-menu-submenu-title"
      );
      if (submenuTitles) {
        submenuTitles.forEach((submenuTitle) => {
          submenuTitle.style.backgroundColor = "transparent";
        });
      }
    },
    //这方法会返回 父级 信息 和传过去的完整信息
    findParentData(data, path, parent = null) {
      for (const item of data) {
        if (item.children) {
          const childMatch = item.children.some((child) => child.path === path);
          if (childMatch) {
            return {
              present: item.present,
              title: item.title,
              icon: item.icon,
              img_url: item.img_url,
              parent: item.parent,
            };
          } else {
            const result = this.findParentData(item.children, path, item);
            if (result) {
              return result;
            }
          }
        }
      }
      return null;
    },

    findParent(menuItems, path) {
      if (menuItems == null) {
        return null;
      }

      return this.findParentData(menuItems, path);
    },

    // 通过路径查询子级完整数据  要传单路径过来
    findObjectByPath(menuItems, path) {
      function findDataByPath(data, path) {
        for (const item of data) {
          if (item.children) {
            const result = findDataByPath(item.children, path);
            if (result) {
              return result;
            }
          }

          if (item.path === path) {
            return item;
          }
        }

        return null;
      }

      if (menuItems == null) {
        return null;
      }

      return findDataByPath(menuItems, path);
    },

    //加载所有用户菜单数据
    loadAllUserMenu() {
      //二级菜单展开

      var latelyrouter = this.$getCache("latelyrouter");
      var theCurrentlySelectedPage =
        latelyrouter && latelyrouter.length > 0
          ? latelyrouter[latelyrouter.length - 1]
          : "";

      //二级菜单展开结束

      this.$axios
        .get("api/User/UserAllMenu")
        .then((response) => {
          if (response.data.ret === 1) {
            this.allMenuItems = response.data.data;

            // var menu = this.findParent(this.allMenuItems, theCurrentlySelectedPage)
            // if (menu == null) {
            //   // this.currentLevel1Menu = 1;
            // }
            // else {
            //   this.currentLevel1Menu = menu.parent;
            // }

            this.loadCurrentUserNavigationBar();
          }
        })
        .catch((error) => {
          // 处理错误
        });
    },

    //加载当前用户最近的页面的导航栏
    loadCurrentUserNavigationBar() {


      const params = {
        parent: this.currentLevel1Menu,
      };



      // console.log("测试");
      // console.log(this.allMenuItems);
      // console.log(this.$route.path);



      var menu = this.findParent(this.allMenuItems, this.$route.path);
      var select = this.findObjectByPath(this.allMenuItems, this.$route.path);

      if (Menu === null || select == null) {
        if (this.menuItems_catalogue.length > 0) {
          params.parent = this.menuItems_catalogue[0].id;
        }
      }
      else {
        params.parent = select.one_id;
      }
      console.log(menu, '二级节点');
      console.log(JSON.stringify(select), '根节点');



      this.$axios
        .get("api/User/UserMenu", { params })
        .then((response) => {
          if (response.data.ret === 1) {
            this.menuItems = response.data.data;

            var tags = this.$getCache("Tag");
            var path = null;
            if (tags.length > 0 && tags != null) {
              tags.forEach((p) => {
                if (p.select == true) {
                  path = p.path;
                }
              });
            }

            var menu = this.findParent(this.allMenuItems, path);
            var select = this.findObjectByPath(this.allMenuItems, path);


            this.expandMenu(menu.present, select.present);
            this.CurrentPage1.one_title;
          }
        })
        .catch((error) => {
          // 处理错误
        });
    },

    // tag标签关闭事件
    tagClosureEvent(tag) {
      if (this.Tag.length === 1) {
        return;
      }
      // alert(JSON.stringify(this.Tag));

      var pages = "";
      var tag2 = this.Tag;
      if (tag.select == true) {
        tag2 = tag2.filter((p) => p.index !== tag.index);

        if (tag2.length > 0) {
          tag2[tag2.length - 1].select = true;
          pages = tag2[tag2.length - 1].path;
        }
      } else {
        tag2 = tag2.filter((p) => p.index !== tag.index);
      }

      this.Tag = tag2;

      if (pages != "") {
        this.RouterPath(pages);
      }
    },
    Text() { },
    // tag标签点击事件
    tagOnclick(path) {
      // alert("执行");
      this.RouterPath(path);
    },
    // 注意1111
    scrollToTag(index) { },
    // tag 左箭头 事件

    tagLeftArrowClickEvent() {
      this.scrollSmoothly(-110);
    },

    // tag 右箭头 事件
    tagRighttArrowClickEvent() {
      this.scrollSmoothly(110);
    },
    tagclear() {
      this.Tag = [];
      var tag = {
        name: "工作台",
        path: "/Home",
        select: true,
        index: 1,
      };
      this.select_menu = "";
      document.title = tag.name;
      this.Tag.push(tag);
      this.$router.push(tag.path);
      this.$setCache("CurrentPage1", this.CurrentPage1, 0);
      this.$setCache("CurrentPage2", this.CurrentPage2, 0);
      this.$setCache("CurrentPage3", this.CurrentPage3, 0);
    },
    // 滚动条 tag标签的 参数为滚动位置
    scrollSmoothly(distance) {
      const bottomList = this.$refs.bottomList;

      // 获取当前滚动位置
      const currentScroll = bottomList.scrollLeft;

      // 计算目标滚动位置
      const targetScroll = currentScroll + distance;

      // 使用平滑滚动效果
      bottomList.scrollTo({
        left: targetScroll,
        behavior: "smooth",
      });
    },

    executeNextTick() {
      try{
        this.$nextTick(() => {
          if( this.$refs.myMenu==null){
            return;
          }
        this.$refs.myMenu.updateOpened();
        // 去除样式
        const submenuTitles = document.querySelectorAll(
          ".ivu-menu-submenu-title"
        );
        if (submenuTitles) {
          submenuTitles.forEach((submenuTitle) => {
            submenuTitle.style.backgroundColor = "transparent";
          });
        }
        //去除样式结束
      });
      }
      catch(e){

      }
      

    },
    quit() {
      this.$clearAllCache();
      router.push("/");
      document.title = "登录页";
    },
    // 模块目录的点击事件
    moduleDirectory_click(value) {
      var params = {
        parent: value.id + "",
      };
      // alert(JSON.stringify(value));

      this.$axios
        .get("api/User/UserMenu", { params })
        .then((response) => {
          if (response.data.ret === 1) {
            this.menuItems = response.data.data;
            //  this.CurrentPage1 = value.name;
          }
        })
        .catch((error) => {
          // 处理错误
        });
    },
    // 模块目录初始化点击事件
    moduleDirectoryInitialization() {
      this.$axios
        .get("api/User/UserMenuOne")
        .then((response) => {
          if (response.data.ret === 1) {
            this.menuItems_catalogue = response.data.data;
            this.loadAllUserMenu();
          }
        })
        .catch((error) => { })
        .finally(() => { });
    },

    // 导航栏左边加载
    LodingMenu() {
      const params = {
        parent: this.currentLevel1Menu,
      };

      this.$axios
        .get("api/User/UserMenu", { params })
        .then((response) => {
          if (response.data.ret === 1) {
            this.menuItems = response.data.data;
            this.executeNextTick();
          }
        })
        .catch((error) => {
          // 处理错误
        })
        .finally(() => { });
    },
    RouterPath(path) {
      try {
        // 跳转的是工作台
        if (path == "/Home") {
          this.Tag.forEach((p) => {
            p.select = false;
            if (p.path == path) {
              p.select = true;
            }
          });

          this.select_menu = "";
          document.title = "工作台";
          this.Tag = this.Tag.slice();
          router.push({ path: path });
          return;
        }

        if (path == "") {
          this.$Message.error("页面路径为空！请联系管理员配置路径！");
          return;
        }

        var select = this.findObjectByPath(this.allMenuItems, path);

        // alert(JSON.stringify(select));

        //获取这个路径
        var one_id = select.one_id;

        // 如果 是当前的导航栏则就不需要刷新
        if (this.currentLevel1Menu == one_id) {
        } else {
          this.currentLevel1Menu = one_id;
          this.LodingMenu(); //重新渲染左边的导航栏数据
        }

        if (this.Tag == null) {
          var tars = {
            name: select.title,
            path: select.path,
            select: true,
            index: 1,
          };
          this.Tag = [];
          this.Tag.push(tars);
        } else {
          var biaoji = false;
          this.Tag.forEach((p) => {
            p.select = false;
            if (p.path == path) {
              p.select = true;
              biaoji = true;
              return;
            }
          });

          if (!biaoji) {
            var tars = {
              name: select.title,
              path: select.path,
              select: true,
              index: this.Tag.length + 1,
            };
            this.Tag.push(tars);
          }
        }

        this.menu = select.parent;
        this.select_menu = select.present;
        this.Tag = this.Tag.slice();
        // this.Tag=this.Tag;

        router.push({ path: path });
        // this.executeNextTick();
      } catch (error) {
        console.log(error);
      }
    },
  },
};
</script>

<style scoped lang="less">
.views {
  // padding: 13px;
}

.modal-body {
  height: 150px;

  .upload {
    width: 150px;
    height: 150px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 3px dashed #dddddd;
  }

  .Unloadimg-Input {
    width: 120px;
    height: 120px;
    // background-color: red;
    // background: url(/src/img/shangchuan.png)no-repeat;
    background-size: 100% 100%;
  }

  .modal-body-left {
    float: left;
    width: 25%;
    height: 100%;
  }

  .modal-body-right {
    float: left;
    width: 75%;
    height: 100%;

    .modal-body-right-line {
      height: 50px;
      width: 100%;
      // background-color: red;
    }
  }

  .modal-filter {
    height: 50px;
    width: 300px;
    float: left;
    display: flex;
    align-items: center;
    justify-content: center;

    Input {
      line-height: 29px;
      width: 300px;
    }

    .Radio-Class {
      width: 60px;
    }

    label {
      font-size: 12px;
      width: 200px;
      text-align: right;
    }

    // Input {

    //   height: 28px;
    //   width: 120px;
    // }
  }
}

.MenuTop {
  width: 80%;
  height: 100%;

  span {
    margin-left: 20px;
  }

  .MenuTop-Icon {
    position: absolute;
    top: 17px;
    left: 25px;
    // float: left;
    // margin-right: 6px;
    // margin-top: 3px;
  }

  .MenuImg {
    width: 16px;
    height: 16px;
    position: absolute;
    top: 16px;
    left: 24px;
  }
}

.layout {
  // border: 1px solid #d7dde4;
  // background: #f5f7f9;
  position: relative;
  // border-radius: 4px;

  background-color: #08499e;
  background-repeat: no-repeat;
  overflow: hidden;
  width: 100%;
  height: 100%;
}

.layout-header-bar {
  background: #fff;
  box-shadow: 0 1px 1px rgba(0, 0, 0, 0.1);
}

.Menu-top {
  width: 100%;
  height: 50px;

  align-items: center;
  /* 实现垂直居中 */
  justify-content: center;
  display: flex;

  .Menu-top-center {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    /* 实现垂直居中 */
    justify-content: center;

    div {
      font-weight: 700;
      width: 100%;
      // height: 50px;
      color: white;
      font-size: 18px;
      text-align: center;
      margin-top: 10px;
    }
  }
}

.rotate-icon {
  transform: rotate(-90deg);
}

.dev-run-preview .dev-run-preview-edit {
  display: none;
}

.menu-icon {
  transition: all 0.3s;
}

.bottom {
  background-color: #f0f0f0;
  width: 100%;
  height: 35px;
  display: flex;
  box-shadow: 0 0 0 0.5px #ccc;

  .bottom-icon {
    cursor: pointer;
    float: left;
    height: 100%;
    display: flex;
    align-items: center;
    /* 实现垂直居中 */
    justify-content: center;
    /* 实现水平居中 */
    width: 30px;
    background-color: #fff;
    box-shadow: 0 0 0 0.5px #ccc;
    z-index: 100;
  }

  .bottom-list {
    flex: 1;
    height: 100%;
    box-shadow: inset 0 0 0 0.5px transparent;
    // background-color: red;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    overflow-y: hidden;
    /* 隐藏水平方向滚动条 */
    overflow-x: auto;

    /* 允许垂直方向滚动条 */
    // overflow: hidden;

    /* 隐藏滚动条，但允许滑动 */
    .tag-list {
      // width: 120px;
      height: 20px;
    }

    .bottom-list-item {
      // margin-top: 2px;
      white-space: nowrap;
      width: auto;
      // min-width: 100px;
      // min-width: 100px;
      height: 100%;
      float: left;
      margin-left: 5px;

      display: flex;

      align-items: center;

      .bottom-list-items {
        width: 100%;
        height: 80%;
        display: flex;
        min-width: 100px;
        align-items: center;
        background-color: #fff;
        // background-color: red;
      }

      .bottom-list-item-left {
        height: 100%;
        width: 30px;
        margin-left: 5px;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100;

        .bottom-list-item-left-yq {
          width: 12px;
          height: 12px;
          border-radius: 12px;
          // background-color: #E7E9EB;
          background-color: #515a6e;
        }

        .bottom-list-item-left-yqb {
          width: 12px;
          height: 12px;
          border-radius: 12px;
          // background-color: #E7E9EB;
          background-color: #e7e9eb;
        }
      }

      .bottom-list-item-right {
        height: 100%;
        width: auto;
        display: flex;
        align-items: center;
        font-size: 12px;
        user-select: none;
        z-index: 100;
        min-width: 50px;
      }

      .bottom-list-item-close {
        height: 100%;
        width: 30px;
        margin-right: 5px;
        float: right;

        display: flex;
        align-items: center;
        justify-content: flex-end;
        /* 将子元素靠右对齐 */
      }
    }

    .bottom-list-item:hover {
      cursor: pointer;
    }
  }

  /* Webkit 浏览器（Chrome、Safari等）*/
  .bottom-list::-webkit-scrollbar {
    height: 3px;
  }

  .bottom-list::-webkit-scrollbar-thumb {
    background-color: #ccc;
  }

  .bottom-list::-webkit-scrollbar-track {
    background-color: transparent;
    /* 设置轨道颜色 */
  }
}

.head-top {
  width: 100%;
  height: 40px;
  float: left;
  // background-color: red;

  .top {
    height: 100%;
    width: 100%;
    display: flex;
    align-items: center; //垂直
    // justify-content: center;  //y元素居中
    // background-color: red;
    position: relative;
  }

  .top-right {
    width: 70%;
    height: 100%;
    position: absolute;
    // background-color: blue;
    top: 0;
    right: 0;

    .top-right-item {
      float: right;
      height: 100%;
      // width: 150px;
      display: flex;
      align-items: center; //垂直
    }
  }
}

.top-right-item:hover {
  cursor: pointer;
}

.Sider {
  // background-image: url("../img/menuimg.jpg");
  // background-color: #08499e;
  background-repeat: no-repeat;
  // background-color: transparent;
  background-size: 110% 110%;
  // background-color: #fff;
  // background-color: #2d8cf0;

  .Menu {
    // background-color: ;
    background-color: transparent;

    /*  */
    .MenuItem {
      background-color: transparent;
    }

    .ivu-menu-item-active {
      // background-color:red !important;
    }

    .ivu-menu-submenu-title {
      background-color: red;
    }

    .MenuItem :hover {
      background-color: transparent;
    }
  }
}

// 菜单栏选中
// @layer high-priority {
//   .ivu-menu-item.ivu-menu-item-active.ivu-menu-item-selected {
//     background-color: #2a3535 !important;

//   }
// }</style>
