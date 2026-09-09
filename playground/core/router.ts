import { createWebHistory, createRouter } from "vue-router";

import Button from "@/demos/atoms/action/Button.vue";
import Checkbox from "@/demos/atoms/form/Checkbox.vue";
import Toggle from "@/demos/atoms/form/Toggle.vue";
import Copy from "@/demos/atoms/feedback/Copy.vue";
import EmptyPlaceholder from "@/demos/atoms/feedback/EmptyPlaceholder.vue";
import Icon from "@/demos/atoms/data-display/Icon.vue";
import Img from "@/demos/atoms/data-display/Img.vue";
import BooleanIndicator from "@/demos/atoms/data-display/BooleanIndicator.vue";
import Pagination from "@/demos/atoms/navigation/Pagination.vue";
import TextDemo from "@/demos/atoms/data-display/Text.vue";
import SkeletonDemo from "@/demos/atoms/feedback/Skeleton.vue";
import Tooltip from "@/demos/atoms/feedback/Tooltip.vue";
import Input from "@/demos/molecules/form/Input.vue";
import Textarea from "@/demos/molecules/form/Textarea.vue";
import MultiSelect from "@/demos/molecules/form/MultiSelect.vue";
import Dropdown from "@/demos/molecules/form/Dropdown.vue";
import FileUpload from "@/demos/organisms/form/FileUpload.vue";
import ModalDemo from "@/demos/molecules/overlay/Modal.vue";
import Alert from "@/demos/molecules/feedback/Alert.vue";
import ScrollObserver from "@/demos/lib/ScrollObserver.vue";
import TabsDemo from "@/demos/molecules/navigation/Tabs.vue";
import FormCreate from "@/demos/organisms/form/FormCreate.vue";
import ConfirmModal from "@/demos/organisms/overlay/ConfirmModal.vue";
import StepperModal from "@/demos/organisms/overlay/StepperModal.vue";
import ModalList from "@/demos/organisms/overlay/ModalList.vue";
import DetailList from "@/demos/organisms/data-display/DetailList.vue";
import LabelList from "@/demos/organisms/data-display/LabelList.vue";
import RecordList from "@/demos/organisms/data-display/RecordList.vue";
import VerticalTabs from "@/demos/organisms/navigation/VerticalTabs.vue";

// пути — по группам (form/overlay/data-display/navigation/feedback/…), без деления по слоям
const routes = [
    { path: "/", redirect: "/action/button" },
    { path: "/action/button", component: Button },

    { path: "/form/input", component: Input },
    { path: "/form/textarea", component: Textarea },
    { path: "/form/checkbox", component: Checkbox },
    { path: "/form/toggle", component: Toggle },
    { path: "/form/dropdown", component: Dropdown },
    { path: "/form/multi-select", component: MultiSelect },
    { path: "/form/form-create", component: FormCreate },
    { path: "/form/file-upload", component: FileUpload },

    { path: "/overlay/modal", component: ModalDemo },
    { path: "/overlay/confirm-modal", component: ConfirmModal },
    { path: "/overlay/stepper-modal", component: StepperModal },
    { path: "/overlay/modal-list", component: ModalList },

    { path: "/data-display/icon", component: Icon },
    { path: "/data-display/img", component: Img },
    { path: "/data-display/boolean-indicator", component: BooleanIndicator },
    { path: "/data-display/text", component: TextDemo },
    { path: "/data-display/detail-list", component: DetailList },
    { path: "/data-display/label-list", component: LabelList },
    { path: "/data-display/record-list", component: RecordList },

    { path: "/navigation/pagination", component: Pagination },
    { path: "/navigation/tabs", component: TabsDemo },
    { path: "/navigation/vertical-tabs", component: VerticalTabs },

    { path: "/feedback/copy", component: Copy },
    { path: "/feedback/skeleton", component: SkeletonDemo },
    { path: "/feedback/tooltip", component: Tooltip },
    { path: "/feedback/empty-placeholder", component: EmptyPlaceholder },
    { path: "/feedback/alert", component: Alert },

    { path: "/behavior/scroll-observer", component: ScrollObserver },
];

export default createRouter({
    history: createWebHistory(),
    routes,
});
