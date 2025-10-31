<template>
    <div class="layout">
      <Sider
        :style="{ position: 'fixed', height: '100vh', left: 0, overflow: 'auto' }"
        hide-trigger
        collapsible
        :collapsed-width="78"
        v-model="isCollapsed"
      >
      <!--  :open-names 父菜单绑定的属性  active-name 子菜单绑定的 默认选择项 -->
        <Menu :active-name="select_menu" :open-names="menu"  theme="dark" width="auto" @on-select="handleMenuSelect"  >
          <Submenu name="1" >
            <template #title>
              <Icon type="ios-navigate"></Icon>
              <span v-if="isCollapsed ==false">基础配置</span>
            </template>
            <MenuItem name="1-1">Option 1</MenuItem>
            <MenuItem name="1-2">Option 2</MenuItem>
            <MenuItem name="1-3">Option 3</MenuItem>
          </Submenu>
          <Submenu name="2">
            <template #title>
              <Icon type="ios-keypad"></Icon>
              <span v-if="isCollapsed ==false">    Item 2</span>
          
            </template>
            <MenuItem name="2-1">Option 1</MenuItem>
            <MenuItem name="2-2">Option 2</MenuItem>
          </Submenu>
          <Submenu name="3">
            <template #title>
              <Icon type="ios-analytics"></Icon>
              <span v-if="isCollapsed ==false">    Item 2</span>
            </template>
            <MenuItem name="3-1">Option 1</MenuItem>
            <MenuItem name="3-2">Option 2</MenuItem>
          </Submenu>
        </Menu>
        <button @click="sayHello">你好</button>
      </Sider>
      <Layout :style="{ marginLeft: isCollapsed ? '78px' : '200px', transition: 'margin .2s ease' }">
        <Header :style="{ background: '#fff', boxShadow: '0 2px 3px 2px rgba(0,0,0,.1)' }"></Header>
        <Content :style="{ padding: '0 16px 16px' }">
          <Breadcrumb :style="{ margin: '16px 0' }">
            <!-- <BreadcrumbItem>Home</BreadcrumbItem>
            <BreadcrumbItem>Components</BreadcrumbItem>
            <BreadcrumbItem>Layout</BreadcrumbItem> -->
          </Breadcrumb>
          <Card>
            <div style="height: 600px;">Content</div>
          </Card>
        </Content>
      </Layout>
    </div>
  </template>
  
  <script>
  export default {
    name: "layout2",
    data() {
      return {
        isCollapsed: false,
        select_menu:"12",
        menu:['1','2'],

      };
    },
    methods: {
      sayHello() {
        this.isCollapsed = !this.isCollapsed;
      },
      handleMenuSelect(){
      

      }
    },
  };
  </script>
  
  <style scoped>
  .layout {
    border: 1px solid #d7dde4;
    background: #f5f7f9;
    position: relative;
    border-radius: 4px;
    overflow: hidden;
    width: 100%;
    height: 100%;
  }
  
  .layout-header-bar {
    background: #fff;
    box-shadow: 0 1px 1px rgba(0, 0, 0, .1);
  }
  
  .dev-run-preview .dev-run-preview-edit {
    display: none;
  }
  </style>
  