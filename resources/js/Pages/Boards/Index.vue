<script setup>
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout.vue';
import { Head, Link, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';
import Modal from '@/Components/Modal.vue';
import PrimaryButton from '@/Components/PrimaryButton.vue';
import SecondaryButton from '@/Components/SecondaryButton.vue';
import TextInput from '@/Components/TextInput.vue';
import InputLabel from '@/Components/InputLabel.vue';
import InputError from '@/Components/InputError.vue';

defineProps({
    boards: Array,
});

const showCreateBoardModal = ref(false);

const form = useForm({
    name: '',
});

const openCreateModal = () => {
    showCreateBoardModal.value = true;
};

const closeModal = () => {
    showCreateBoardModal.value = false;
    form.reset();
};

const submitNewBoard = () => {
    form.post(route('boards.store'), {
        preserveScroll: true,
        onSuccess: () => closeModal(),
        onError: () => {
        },
    });
};
</script>

<template>
    <Head title="Papan Proyek" />

    <AuthenticatedLayout>
        <template #header>
            <div class="flex justify-between items-center">
                <h2 class="font-semibold text-xl text-gray-800 leading-tight">
                    Papan Proyek Anda
                </h2>
                <PrimaryButton @click="openCreateModal">
                    Buat Papan Baru
                </PrimaryButton>
            </div>
        </template>

        <div class="py-12 bg-slate-50 min-h-[calc(100vh-112px)]">
            <div class="max-w-7xl mx-auto sm:px-6 lg:px-8">

                <div v-if="boards.length > 0" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    <Link
                        v-for="board in boards"
                        :key="board.id"
                        :href="route('boards.show', board.id)"
                        class="block bg-white/70 backdrop-blur-lg rounded-xl border border-gray-200 p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                    >
                        <h3 class="font-bold text-lg text-slate-900 truncate">
                            {{ board.name }}
                        </h3>
                        <p class="text-sm text-slate-500 mt-2">
                            Akses: Admin </p>
                    </Link>
                </div>

                <div v-else class="text-center bg-white/70 backdrop-blur-lg border border-gray-200 rounded-xl p-16 shadow-lg">
                    <svg class="h-16 w-16 mx-auto text-slate-400" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 0 0-1.883 2.542l.857 6a2.25 2.25 0 0 0 2.227 1.932H19.5a2.25 2.25 0 0 0 2.227-1.932l.857-6a2.25 2.25 0 0 0-1.883-2.542m-16.5 0V6A2.25 2.25 0 0 1 6 3.75h12A2.25 2.25 0 0 1 20.25 6v3.776" /></svg>
                    <h3 class="text-2xl font-bold text-slate-800 mt-4">Mulai Proyek Pertamamu!</h3>
                    <p class="mt-2 text-slate-500">Anda belum memiliki papan proyek. Klik tombol "Buat Papan Baru" di pojok kanan atas untuk memulai.</p>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>

    <Modal :show="showCreateBoardModal" @close="closeModal">
        <div class="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg p-6 m-4">
            <h2 class="text-lg font-bold text-slate-900 mb-4">
                Buat Papan Proyek Baru
            </h2>
            <form @submit.prevent="submitNewBoard">
                <div>
                    <InputLabel for="boardName" value="Nama Papan Proyek" />
                    <TextInput
                        id="boardName"
                        v-model="form.name"
                        type="text"
                        class="mt-1 block w-full"
                        placeholder="Contoh: 'Proyek Himpunan'"
                        required
                        autofocus
                    />
                    <InputError :message="form.errors.name" class="mt-2" />
                </div>

                <div class="mt-6 flex justify-end gap-4">
                    <SecondaryButton @click="closeModal"> Batal </SecondaryButton>
                    <PrimaryButton :disabled="form.processing">
                        Simpan
                    </PrimaryButton>
                </div>
            </form>
        </div>
    </Modal>
</template>
