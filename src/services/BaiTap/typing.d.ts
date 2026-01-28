declare module BaiTap {
	export interface TodoItem {
		id: string;
		title: string;
		description?: string;
		completed: boolean;
		createdAt: string;
		updatedAt: string;
		priority?: 'low' | 'medium' | 'high';
		dueDate?: string;
	}
}
