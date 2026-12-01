import { defineStore } from "pinia";
import apiClient from "@/plugins/axios";

// Backend (Prisma) memakai materialId/name/descriptions/quantity/status,
// UI memakai kode/nama/deskripsi/stok.
// kode diturunkan dari materialId karena tabel Material tidak punya kolom kode.
const toUiItem = (apiItem) => ({
  id: apiItem.materialId,
  kode: "MT" + String(apiItem.materialId).padStart(3, "0"),
  nama: apiItem.name,
  deskripsi: apiItem.descriptions,
  stok: apiItem.quantity,
  status: apiItem.status,
});

const toApiItem = (item) => ({
  name: item.nama,
  descriptions: item.deskripsi,
  quantity: Number(item.stok),
});

export const useItemStore = defineStore("itemStore", {
  state: () => ({
    items: [],
  }),

  getters: {
    getItemByKode: (state) => (kode) =>
      state.items.find((item) => item.kode === kode),
    totalItems: (state) => state.items.length,
    availableItems: (state) => state.items.filter((item) => item.stok > 0),
  },

  actions: {
    async fetchItems() {
      try {
        const response = await apiClient.get("/materials");
        this.items = response.data.map(toUiItem);
      } catch (error) {
        console.error("Failed to fetch items:", error);
      }
    },

    async addItem(item) {
      const exists = this.items.some((i) => i.kode === item.kode);
      if (exists) {
        alert("Kode barang sudah ada!");
        return;
      }
      try {
        const response = await apiClient.post("/materials", toApiItem(item));
        this.items.push(toUiItem(response.data));
      } catch (error) {
        console.error("Failed to add item:", error);
      }
    },

    async updateItem(updatedItem) {
      try {
        const response = await apiClient.put(
          `/materials/${updatedItem.id}`,
          toApiItem(updatedItem)
        );
        const index = this.items.findIndex(
          (item) => item.id === updatedItem.id
        );
        if (index !== -1) {
          this.items[index] = toUiItem(response.data);
        }
      } catch (error) {
        console.error("Failed to update item:", error);
      }
    },

    async deleteItem(kode) {
      const target = this.items.find((item) => item.kode === kode);
      if (!target) {
        console.error("Item is undefined");
        return;
      }
      try {
        await apiClient.delete(`/materials/${target.id}`);
        this.items = this.items.filter((item) => item.kode !== kode);
      } catch (error) {
        console.error("Failed to delete item:", error);
      }
    },
  },

  persist: true,
});
