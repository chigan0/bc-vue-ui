<script lang="ts" setup>
    // навигация по группам — atoms/molecules не разделяем
    const nav = [
        { group: "action", items: [{ path: "/action/button", label: "Button" }] },
        {
            group: "form",
            items: [
                { path: "/form/input", label: "Input" },
                { path: "/form/textarea", label: "Textarea" },
                { path: "/form/checkbox", label: "Checkbox" },
                { path: "/form/toggle", label: "Toggle" },
                { path: "/form/dropdown", label: "Dropdown" },
                { path: "/form/multi-select", label: "MultiSelect" },
                { path: "/form/form-create", label: "FormCreate" },
                { path: "/form/file-upload", label: "FileUpload" },
            ],
        },
        {
            group: "overlay",
            items: [
                { path: "/overlay/modal", label: "Modal" },
                { path: "/overlay/confirm-modal", label: "ConfirmModal" },
                { path: "/overlay/stepper-modal", label: "StepperModal" },
                { path: "/overlay/modal-list", label: "ModalList" },
            ],
        },
        {
            group: "navigation",
            items: [
                { path: "/navigation/pagination", label: "Pagination" },
                { path: "/navigation/tabs", label: "Tabs" },
                { path: "/navigation/vertical-tabs", label: "VerticalTabs" },
            ],
        },
        {
            group: "data-display",
            items: [
                { path: "/data-display/icon", label: "Icon" },
                { path: "/data-display/img", label: "Img" },
                { path: "/data-display/boolean-indicator", label: "BooleanIndicator" },
                { path: "/data-display/text", label: "Text" },
                { path: "/data-display/detail-list", label: "DetailList" },
                { path: "/data-display/label-list", label: "LabelList" },
                { path: "/data-display/record-list", label: "RecordList" },
            ],
        },
        {
            group: "feedback",
            items: [
                { path: "/feedback/copy", label: "Copy" },
                { path: "/feedback/skeleton", label: "Skeleton" },
                { path: "/feedback/tooltip", label: "Tooltip" },
                { path: "/feedback/empty-placeholder", label: "EmptyPlaceholder" },
                { path: "/feedback/alert", label: "Alert" },
            ],
        },
        {
            group: "behavior",
            items: [{ path: "/behavior/scroll-observer", label: "ScrollObserver" }],
        },
    ];
</script>

<template>
    <div class="layout flex">
        <nav class="nav">
            <div v-for="g in nav" :key="g.group" class="nav__group">
                <div class="nav__group-title">{{ g.group }}</div>
                <RouterLink
                    v-for="it in g.items"
                    :key="it.path"
                    :to="it.path"
                    class="nav__link"
                    active-class="nav__link--active"
                >
                    {{ it.label }}
                </RouterLink>
            </div>
        </nav>

        <main class="content wd-100">
            <RouterView />
        </main>
    </div>
</template>

<style scoped>
    .layout {
        display: flex;
        grid-template-columns: 200px 1fr;
        min-height: 100vh;
        padding: 0 0 48px 0;
    }

    .nav {
        display: flex;
        flex-direction: column;
        gap: 14px;
        padding: 16px 10px;
        border-right: 1px solid #e3e6ea;
        background: #fafbfc;
        overflow: auto;
        position: fixed;
        left: 0;
        top: 0;
        width: 200px;
        overflow: auto;
        height: 100%;
    }

    .nav__group-title {
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #9ca3af;
        padding: 0 6px 4px;
    }

    .nav__link {
        display: block;
        padding: 6px 10px 6px 14px;
        border-radius: 8px;
        text-decoration: none;
        color: #374151;
        font-size: 0.88rem;
    }
    .nav__link:hover { background: #eef0f3; }
    .nav__link--active { background: #2563eb; color: #fff; }

    .content { 
        padding: 8px 24px; 
        overflow: auto; 
        flex-grow: 1;
        width: 100%;
        margin-left: 200px;
    }
</style>
