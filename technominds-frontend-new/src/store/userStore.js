import { defineStore } from "pinia";
import apiClient from "@/plugins/axios";
export const useUserStore = defineStore("userStore", {
  state: () => ({
    users: [],
  }),

  actions: {
    async fetchUsers() {
      try {
        const response = await apiClient.get("/user");

        this.users = response.data;
      } catch (error) {
        console.error("Failed to fetch users:", error);
      }
    },

    
    async addUser(user) {
      try {
        const response = await apiClient.post("/user", user);

        this.users.push(response.data);
      } catch (error) {
        console.error("Failed to add user:", error.message);
      }
    },

    async updateUser(user) {
      try {
        const response = await apiClient.patch(`/user/${user.userId}`, user);
        const index = this.users.findIndex((u) => u.userId === user.userId);

        if (index !== -1) {
          this.users.splice(index, 1, response.data);
        }
      } catch (error) {
        console.error("Failed to update user:", error);
      }
    },

    async deleteUser(id) {
      try {
        await apiClient.delete(`/user/${id}`);

        this.users = this.users.filter((user) => user.userId !== id);
      } catch (error) {
        console.error("Failed to delete user:", error);
      }
    },
  },
});
