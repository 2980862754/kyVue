<template>
    <div>
        <ul>
            <!-- 递归渲染树节点 -->
            <li v-for="node in data" :key="node.id"
                :class="{ 'node-expanded': node.expand, 'node-selected': node.selected }"
                @mouseenter="hoverNode = node.id" @mouseleave="hoverNode = null">
                <div class="node-container">
                    <!-- 展开/收起图标 -->
                    <span class="expand-icon" @click="toggleExpand(node)"
                        :style="{ opacity: node.children && node.children.length ? 1 : 0, pointerEvents: node.children && node.children.length ? 'auto' : 'none' }">
                        <Icon :type="node.expand ? 'md-arrow-dropdown' : 'md-arrow-dropright'" />
                    </span>
                    <!-- 节点标题 -->
                    <span class="node-title" @click="selectNode(node)"
                        :class="{ 'node-title-selected': node.selected }">
                        {{ node.title }}
                    </span>
                    <!-- 操作按钮 -->
                    <div class="node-actions">
                        <!-- <Icon type="ios-add" @click.stop="addNode(node)" class="action-icon" />
                        <Icon type="ios-create-outline" @click.stop="editNode(node)" class="action-icon" />
                        <Icon type="ios-remove" @click.stop="deleteNode(node)" class="action-icon" /> -->
                    </div>
                </div>
                <!-- 子节点容器 -->
                <transition name="slide">
                    <ul v-if="node.expand && node.children && node.children.length" class="children-container">
                        <tree :data="node.children" @add-node="$emit('add-node', $event)"
                            @edit-node="$emit('edit-node', $event)" @delete-node="$emit('delete-node', $event)"
                            @select-node="$emit('select-node', $event)"></tree>
                    </ul>
                </transition>
            </li>
        </ul>
    </div>
</template>

<script>
export default {
    name: 'Tree',
    props: {
        data: {
            type: Array,
            required: true,
        },
    },
    data() {
        return {
            hoverNode: null, // 当前悬停的节点 ID
        };
    },
    methods: {
        // 切换节点的展开/收起状态
        toggleExpand(node) {
            node.expand = !node.expand;
            this.$emit('toggle-expand', node);
        },
        // 添加子节点
        addNode(parentNode) {
            this.$emit('add-node', parentNode);
        },
        // 编辑节点
        editNode(node) {
            this.$emit('edit-node', node);
        },
        // 删除节点
        deleteNode(node) {
            this.$emit('delete-node', node);
        },
        // 选中节点
        selectNode(node) {
            this.clearSelection(this.data);
            node.selected = true;
            this.$emit('select-node', node);
        },
        // 清空所有节点的选中状态
        clearSelection(nodes) {
            nodes.forEach((node) => {
                node.selected = false;
                if (node.children && node.children.length) {
                    this.clearSelection(node.children);
                }
            });
        },
    },
};
</script>

<style scoped>
/* 基础样式 */
ul {
    list-style-type: none;
    padding-left: 0;
}

li {
    margin: 5px 0;
    padding: 0;
    border-radius: 4px;
    transition: background-color 0.3s ease;
    font-size: 12px;
}

/* 节点容器 */
.node-container {
    display: flex;
    align-items: center;
    margin-bottom: 5px;
}

/* 展开/收起图标 */
.expand-icon {
    cursor: pointer;
    margin-right: 5px;
    transition: transform 0.3s ease;
    color: #666;
}

li.node-expanded .expand-icon {
    transform: rotate(90deg);
}

/* 节点标题 */
.node-title {
    flex-grow: 1;
    float: left;
    cursor: pointer;
    display: inline-block;
    padding: 2px 5px;
}

/* 选中状态样式，字体加粗 */
.node-title-selected {
    font-weight: bold;
    color: inherit;
}

/* 操作按钮 */
.node-actions {
    float: right;
}

/* 图标按钮样式 */
.action-icon {
    cursor: pointer;
    margin-left: 10px;
    font-size: 16px;
    color: #666;
    padding: 5px;
    border: 1px solid #ddd;
    border-radius: 4px;
}

/* 最后一个图标添加右边距 */
.node-actions .action-icon:last-child {
    margin-right: 10px;
}

/* 子节点容器 */
.children-container {
    margin-left: 10px;
}

/* 收起时的动画效果 */
.slide-leave-active {
    transition: all 0.3s ease;
}

.slide-leave-to {
    opacity: 0;
    transform: translateY(-10px);
}
</style>