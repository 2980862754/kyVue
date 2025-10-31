<template>
    <div>
        <ul>
            <li v-for="(node, index) in data" :key="index"
                :class="{ 'node-selected': node.selected }"
                @mouseenter="hoverNode = index" @mouseleave="hoverNode = null">
                <div class="node-container">
                    <!-- 文档图标 -->
                    <span class="document-icon">📄</span> 
                    <!-- 节点标题 -->
                    <span class="node-title" @click="selectNode(node)"
                        :class="{ 'node-title-selected': node.selected }">
                        {{ node.title }}
                    </span>
                    <!-- 操作按钮 -->
                    <div class="node-actions">
                        <span style="font-size: 16px;">{{ node.size || '1KB' }}</span>
                    </div>
                </div>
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
            hoverNode: null, // 当前悬停的节点索引
        };
    },
    methods: {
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

/* 文档图标 */
.document-icon {
    margin-right: 5px;
    color: #666;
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
</style>