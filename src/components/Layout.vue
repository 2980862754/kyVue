<template>
    <div class="layout">
        <Layout>
            <!-- 头部 -->
            <Header>
                <Menu mode="horizontal" theme="dark" active-name="1">
                    <div class="layout-logo"></div>
                    <div class="layout-nav">
                        <MenuItem name="1">
                            <Icon type="ios-navigate"></Icon>
                            Item 1
                        </MenuItem>
                        <MenuItem name="2">
                            <Icon type="ios-keypad"></Icon>
                            Item 2
                        </MenuItem>
                        <MenuItem name="3">
                            <Icon type="ios-analytics"></Icon>
                            Item 3
                        </MenuItem>
                        <MenuItem name="4">
                            <Icon type="ios-paper"></Icon>
                            Item 4
                        </MenuItem>
                    </div>
                </Menu>
            </Header>
            <!-- 中间 -->
            <Layout :style="{padding: '0 50px'}">
                <Breadcrumb :style="{margin: '16px 0'}">
                    <BreadcrumbItem>系统配置</BreadcrumbItem>
                    <BreadcrumbItem>用户管理</BreadcrumbItem>
                    <BreadcrumbItem>用户信息</BreadcrumbItem>
                </Breadcrumb>
                <Content :style="{padding: '24px 0', minHeight: '280px', background: '#fff'}">
                    <Layout>
                        <Sider hide-trigger :style="{background: '#fff'}">
                            <Menu active-name="1-2" theme="light" width="auto" :open-names="['1']">
                                <Submenu name="1">
                                    <template #title>
                                        <Icon type="ios-navigate"></Icon>
                                        组织架构管理
                                    </template>
                                    <MenuItem name="1-1">人员信息</MenuItem>
                                    <MenuItem name="1-2">组织信息</MenuItem>
                                    <MenuItem name="1-3">部门岗位</MenuItem>
                                </Submenu>
                                <Submenu name="2">
                                    <template #title>
                                        <Icon type="ios-keypad"></Icon>
                                        其它配置管理
                                    </template>
                                    <MenuItem name="2-1">合作商管理</MenuItem>
                                    <MenuItem name="2-2">供应商管理</MenuItem>
                                </Submenu>
                                <Submenu name="3">
                                    <template #title>
                                        <Icon type="ios-analytics"></Icon>
                                      字典配置管理
                                    </template>
                                    <MenuItem name="3-1">字典管理</MenuItem>
                                    <MenuItem name="3-2">权限设置</MenuItem>
                                </Submenu>
                            </Menu>
                        </Sider>
                        <Content id ="page_content" :style="{padding: '24px', minHeight: '280px', background: '#fff'}">
                            页面内容
                        </Content>
                    </Layout>
                </Content>
            </Layout>
            <Footer class="layout-footer-center">2011-2016 &copy; View Design</Footer>
        </Layout>
    </div>
</template>
<script>
    export default {
        name:"layout",
        data () {
            return {
                theme: 'light'
            }
        }
    }
</script>
<style scoped>
.layout{
    border: 1px solid #d7dde4;
    /* background: red; */
    position: relative;
    border-radius: 4px;
    overflow: hidden;
    width: 100%;
    height: 100%;

}
.layout-logo{
    width: 100px;
    height: 30px;
    background: #5b6270;
    border-radius: 3px;
    float: left;
    position: relative;
    top: 15px;
    left: 20px;
}
.layout-nav{
    width: 420px;
    margin: 0 auto;
    margin-right: 20px;
}
.layout-footer-center{
    text-align: center;
}

/* #page_content{
    height: 100%;
} */
</style>