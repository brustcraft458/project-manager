<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link, useForm, router } from '@inertiajs/vue3';
import { ref, computed, watchEffect } from 'vue';
import draggable from 'vuedraggable';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import InputLabel from '@/Components/InputLabel.vue';
import InputError from '@/Components/InputError.vue';

const props = defineProps({
    board: Object,
    columns: Object,
});

const pendingList = ref([]);
const ongoingList = ref([]);
const finishedList = ref([]);

watchEffect(() => {
    pendingList.value = props.columns.pending;
    ongoingList.value = props.columns.ongoing;
    finishedList.value = props.columns.finished;
});

const onDragEnd = (event, newColumnId) => {
    let card = null;
    let newIndex = -1;

    if (event.added) {
        // Kartu dipindah ke kolom BARU
        card = event.added.element;
        newIndex = event.added.newIndex;
    } else if (event.moved) {
        // Kartu digeser di dalam kolom YANG SAMA
        card = event.moved.element;
        newIndex = event.moved.newIndex;
    }

    if (card && newIndex !== -1) {
        // Kirim permintaan PATCH ke backend untuk menyimpan posisi baru
        router.patch(route('cards.move', card.id), {
            'column_id': newColumnId,
            'position': newIndex + 1
        }, {
            preserveScroll: true,
        });
    }
};

const newCardInColumn = ref(null);
const newCardInput = ref(null);

const cardForm = useForm({
    title: '',
    column_id: '',
    board_id: props.board.id,
});

const showAddCardForm = (columnId) => {
    newCardInColumn.value = columnId;
    setTimeout(() => newCardInput.value?.focus(), 100);
};

const hideAddCardForm = () => {
    newCardInColumn.value = null;
    cardForm.reset();
};

const submitNewCard = (columnId) => {
    cardForm.column_id = columnId;
    cardForm.post(route('cards.store'), {
        preserveScroll: true,
        onSuccess: () => hideAddCardForm(),
        onError: () => newCardInput.value?.focus(),
    });
};
</script>

<template>
    <Head :title="board.name" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex items-center space-x-2">
                <Link :href="route('boards.index')" class="font-medium text-gray-500 hover:text-gray-700 transition">
                    Papan Proyek
                </Link>
                <span class="text-gray-400">/</span>
                <h2 class="font-semibold text-xl text-gray-800 leading-tight">
                    {{ board.name }}
                </h2>
            </div>
        </template>

        <div class="py-12 bg-slate-50 min-h-[calc(100vh-112px)]">
            <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div class="grid grid-cols-3 gap-6 items-start">

                    <div class="bg-gray-200/50 rounded-xl p-4 flex flex-col">
                        <h3 class="font-bold text-lg text-slate-800 mb-4">Ide (Pending)</h3>
                        <draggable
                            v-model="pendingList"
                            group="cards"
                            @change="(event) => onDragEnd(event, 'pending')"
                            item-key="id"
                            class="space-y-3 min-h-[100px] flex-grow"
                        >
                            <template #item="{ element }">
                                <div class="bg-white rounded-lg p-4 shadow-md border border-gray-200 cursor-move">
                                    {{ element.title }}
                                </div>
                            </template>
                        </draggable>
                        <div class="mt-4">
                            <form v-if="newCardInColumn === 'pending'" @submit.prevent="submitNewCard('pending')">
                                <TextInput
                                    ref="newCardInput"
                                    v-model="cardForm.title"
                                    type="text"
                                    class="mt-1 block w-full"
                                    placeholder="Masukkan judul kartu..."
                                />
                                <div class="mt-2 flex items-center gap-2">
                                    <PrimaryButton :disabled="cardForm.processing">Tambah</PrimaryButton>
                                    <SecondaryButton @click="hideAddCardForm">Batal</SecondaryButton>
                                </div>
                            </form>
                            <button v-else @click="showAddCardForm('pending')" class="w-full text-left p-2 rounded-lg text-gray-500 hover:bg-gray-300/50">
                                + Tambah Kartu
                            </button>
                        </div>
                    </div>

                    <div class="bg-gray-200/50 rounded-xl p-4 flex flex-col">
                        <h3 class="font-bold text-lg text-slate-800 mb-4">Dikerjakan (Ongoing)</h3>
                        <draggable
                            v-model="ongoingList"
                            group="cards"
                            @change="(event) => onDragEnd(event, 'ongoing')"
                            item-key="id"
                            class="space-y-3 min-h-[100px] flex-grow"
                        >
                            <template #item="{ element }">
                                <div class="bg-white rounded-lg p-4 shadow-md border border-gray-200 cursor-move">
                                    {{ element.title }}
                                </div>
                            </template>
                        </draggable>
                        <div class="mt-4">
                            <form v-if="newCardInColumn === 'ongoing'" @submit.prevent="submitNewCard('ongoing')">
                                <TextInput
                                    ref="newCardInput"
                                    v-model="cardForm.title"
                                    type="text"
                                    class="mt-1 block w-full"
                                    placeholder="Masukkan judul kartu..."
                                />
                                <div class="mt-2 flex items-center gap-2">
                                    <PrimaryButton :disabled="cardForm.processing">Tambah</PrimaryButton>
                                    <SecondaryButton @click="hideAddCardForm">Batal</SecondaryButton>
                                </div>
                            </form>
                            <button v-else @click="showAddCardForm('ongoing')" class="w-full text-left p-2 rounded-lg text-gray-500 hover:bg-gray-300/50">
                                + Tambah Kartu
                            </button>
                        </div>
                    </div>

                    <div class="bg-gray-200/50 rounded-xl p-4 flex flex-col">
                        <h3 class="font-bold text-lg text-slate-800 mb-4">Selesai (Finished)</h3>
                        <draggable
                            v-model="finishedList"
                            group="cards"
                            @change="(event) => onDragEnd(event, 'finished')"
                            item-key="id"
                            class="space-y-3 min-h-[100px] flex-grow"
                        >
                            <template #item="{ element }">
                                <div class="bg-white rounded-lg p-4 shadow-md border border-gray-200 cursor-move">
                                    {{ element.title }}
                                </div>
                            </template>
                        </draggable>
                        <div class="mt-4">
                            <form v-if="newCardInColumn === 'finished'" @submit.prevent="submitNewCard('finished')">
                                <TextInput
                                    ref="newCardInput"
                                    v-model="cardForm.title"
                                    type="text"
                                    class="mt-1 block w-full"
                                    placeholder="Masukkan judul kartu..."
                                />
                                <div class="mt-2 flex items-center gap-2">
                                    <PrimaryButton :disabled="cardForm.processing">Tambah</PrimaryButton>
                                    <SecondaryButton @click="hideAddCardForm">Batal</SecondaryButton>
                                </div>
                            </form>
                            <button v-else @click="showAddCardForm('finished')" class="w-full text-left p-2 rounded-lg text-gray-500 hover:bg-gray-300/50">
                                + Tambah Kartu
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
