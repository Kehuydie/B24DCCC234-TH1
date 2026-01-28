import React, { useState, useEffect } from 'react';
import {
	Card,
	Input,
	Button,
	List,
	Checkbox,
	Typography,
	Space,
	Modal,
	Form,
	message,
	Tag,
	Row,
	Col,
	Empty,
	Popconfirm,
	Select,
	DatePicker,
} from 'antd';
import {
	PlusOutlined,
	EditOutlined,
	DeleteOutlined,
	SaveOutlined,
	CloseOutlined,
	CalendarOutlined,
	ClockCircleOutlined,
} from '@ant-design/icons';
import './style.less';
import moment from 'moment';

const { Title, Text } = Typography;
const { TextArea } = Input;
const { Option } = Select;

interface TodoItem {
	id: string;
	title: string;
	description?: string;
	completed: boolean;
	createdAt: string;
	updatedAt: string;
	priority?: 'low' | 'medium' | 'high';
	dueDate?: string;
}

const TodoList: React.FC = () => {
	const [todos, setTodos] = useState<TodoItem[]>([]);
	const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
	const [editingTodo, setEditingTodo] = useState<TodoItem | null>(null);
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [formInstance] = Form.useForm();

	// Load todos từ localStorage
	useEffect(() => {
		const savedTodos = localStorage.getItem('todos');
		if (savedTodos) {
			try {
				setTodos(JSON.parse(savedTodos));
			} catch (error) {
				console.error('Lỗi khi đọc todos từ localStorage:', error);
			}
		}
	}, []);

	// Save todos vào localStorage
	useEffect(() => {
		if (todos.length > 0) {
			try {
				localStorage.setItem('todos', JSON.stringify(todos));
			} catch (error) {
				console.error('Lỗi khi lưu todos vào localStorage:', error);
			}
		}
	}, [todos]);

	const generateId = () => {
		return Date.now().toString(36) + Math.random().toString(36).substr(2);
	};

	const getFilteredTodos = () => {
		switch (filter) {
			case 'active':
				return todos.filter((todo) => !todo.completed);
			case 'completed':
				return todos.filter((todo) => todo.completed);
			default:
				return todos;
		}
	};

	const handleAdd = () => {
		formInstance.resetFields();
		setEditingTodo(null);
		setIsModalVisible(true);
	};

	const handleEdit = (todo: TodoItem) => {
		formInstance.setFieldsValue({
			...todo,
			dueDate: todo.dueDate ? moment(todo.dueDate) : null,
		});
		setEditingTodo(todo);
		setIsModalVisible(true);
	};

	const handleDelete = (id: string) => {
		const newTodos = todos.filter((todo) => todo.id !== id);
		setTodos(newTodos);
		message.success('Đã xóa công việc');
	};

	const handleToggleComplete = (id: string) => {
		const newTodos = todos.map((todo) => {
			if (todo.id === id) {
				return {
					...todo,
					completed: !todo.completed,
					updatedAt: new Date().toISOString(),
				};
			}
			return todo;
		});
		setTodos(newTodos);
	};

	const handleSubmit = (values: any) => {
		const now = new Date().toISOString();

		if (editingTodo) {
			// Edit mode
			const newTodos = todos.map((todo) => {
				if (todo.id === editingTodo.id) {
					return {
						...todo,
						title: values.title,
						description: values.description,
						priority: values.priority,
						dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : undefined,
						updatedAt: now,
					};
				}
				return todo;
			});
			setTodos(newTodos);
			message.success('Đã cập nhật công việc');
		} else {
			// Add mode
			const newTodo: TodoItem = {
				id: generateId(),
				title: values.title,
				description: values.description,
				priority: values.priority,
				dueDate: values.dueDate ? values.dueDate.format('YYYY-MM-DD') : undefined,
				completed: false,
				createdAt: now,
				updatedAt: now,
			};
			setTodos([newTodo, ...todos]);
			message.success('Đã thêm công việc mới');
		}

		setIsModalVisible(false);
		formInstance.resetFields();
		setEditingTodo(null);
	};

	const getPriorityColor = (priority: TodoItem['priority']) => {
		switch (priority) {
			case 'high':
				return 'red';
			case 'medium':
				return 'orange';
			case 'low':
				return 'green';
			default:
				return 'blue';
		}
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString('vi-VN', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});
	};

	const stats = {
		total: todos.length,
		completed: todos.filter((t) => t.completed).length,
		active: todos.filter((t) => !t.completed).length,
	};

	const clearAllTodos = () => {
		setTodos([]);
		localStorage.removeItem('todos');
		message.success('Đã xóa tất cả công việc');
	};

	// Render Modal riêng biệt để tránh lỗi form instance
	const renderModal = () => {
		return (
			<Modal
				title={editingTodo ? 'Chỉnh sửa công việc' : 'Thêm công việc mới'}
				visible={isModalVisible}
				onCancel={() => {
					setIsModalVisible(false);
					formInstance.resetFields();
					setEditingTodo(null);
				}}
				footer={null}
				width={600}
				destroyOnClose
				afterClose={() => {
					formInstance.resetFields();
				}}
			>
				<Form
					form={formInstance}
					layout='vertical'
					onFinish={handleSubmit}
					initialValues={{
						priority: 'medium',
					}}
				>
					<Form.Item
						name='title'
						label='Tiêu đề'
						rules={[{ required: true, message: 'Vui lòng nhập tiêu đề công việc' }]}
					>
						<Input placeholder='Nhập tiêu đề công việc' size='large' maxLength={100} showCount />
					</Form.Item>

					<Form.Item name='description' label='Mô tả'>
						<TextArea placeholder='Nhập mô tả chi tiết (không bắt buộc)' rows={3} maxLength={500} showCount />
					</Form.Item>

					<Row gutter={16}>
						<Col span={12}>
							<Form.Item name='priority' label='Mức độ ưu tiên'>
								<Select placeholder='Chọn mức độ ưu tiên' size='large'>
									<Option value='low'>Thấp</Option>
									<Option value='medium'>Trung bình</Option>
									<Option value='high'>Cao</Option>
								</Select>
							</Form.Item>
						</Col>
						<Col span={12}>
							<Form.Item name='dueDate' label='Hạn hoàn thành'>
								<DatePicker style={{ width: '100%' }} size='large' format='DD/MM/YYYY' placeholder='Chọn ngày' />
							</Form.Item>
						</Col>
					</Row>

					<Form.Item style={{ marginTop: '24px', marginBottom: 0, textAlign: 'right' }}>
						<Space>
							<Button
								onClick={() => {
									setIsModalVisible(false);
									formInstance.resetFields();
									setEditingTodo(null);
								}}
							>
								<CloseOutlined /> Hủy
							</Button>
							<Button type='primary' htmlType='submit'>
								<SaveOutlined /> {editingTodo ? 'Cập nhật' : 'Thêm mới'}
							</Button>
						</Space>
					</Form.Item>
				</Form>
			</Modal>
		);
	};

	return (
		<div className='todo-container'>
			<Card
				title={
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<Title level={2} style={{ margin: 0 }}>
							📝 Todo List
						</Title>
						{todos.length > 0 && (
							<Popconfirm
								title='Bạn có chắc chắn muốn xóa tất cả công việc?'
								onConfirm={clearAllTodos}
								okText='Xóa tất cả'
								cancelText='Hủy'
							>
								<Button danger size='small'>
									Xóa tất cả
								</Button>
							</Popconfirm>
						)}
					</div>
				}
				className='todo-card'
			>
				<Row gutter={[24, 24]}>
					<Col xs={24} md={8}>
						<Card className='todo-stats-card'>
							<Space direction='vertical' size='large' style={{ width: '100%' }}>
								<Button type='primary' icon={<PlusOutlined />} onClick={handleAdd} block size='large'>
									Thêm công việc mới
								</Button>

								<div className='stats-section'>
									<Title level={4} style={{ marginTop: 0 }}>
										📊 Thống kê
									</Title>
									<Row gutter={[16, 16]}>
										<Col span={12}>
											<div className='stat-item'>
												<Text strong>Tổng số:</Text>
												<Tag color='blue'>{stats.total}</Tag>
											</div>
										</Col>
										<Col span={12}>
											<div className='stat-item'>
												<Text strong>Đã hoàn thành:</Text>
												<Tag color='green'>{stats.completed}</Tag>
											</div>
										</Col>
										<Col span={12}>
											<div className='stat-item'>
												<Text strong>Chưa hoàn thành:</Text>
												<Tag color='orange'>{stats.active}</Tag>
											</div>
										</Col>
									</Row>
								</div>

								<div className='filter-section'>
									<Title level={4} style={{ marginTop: 0 }}>
										🔍 Lọc theo
									</Title>
									<Space direction='vertical' style={{ width: '100%' }}>
										<Button type={filter === 'all' ? 'primary' : 'default'} onClick={() => setFilter('all')} block>
											Tất cả ({stats.total})
										</Button>
										<Button
											type={filter === 'active' ? 'primary' : 'default'}
											onClick={() => setFilter('active')}
											block
										>
											Chưa hoàn thành ({stats.active})
										</Button>
										<Button
											type={filter === 'completed' ? 'primary' : 'default'}
											onClick={() => setFilter('completed')}
											block
										>
											Đã hoàn thành ({stats.completed})
										</Button>
									</Space>
								</div>
							</Space>
						</Card>
					</Col>

					<Col xs={24} md={16}>
						<Card className='todo-list-card'>
							{getFilteredTodos().length === 0 ? (
								<Empty
									description={
										<div>
											<p style={{ fontSize: '16px', marginBottom: '8px' }}>
												{filter === 'all'
													? 'Chưa có công việc nào. Hãy thêm công việc mới!'
													: filter === 'active'
													? 'Không có công việc nào chưa hoàn thành'
													: 'Không có công việc nào đã hoàn thành'}
											</p>
											{filter !== 'all' && (
												<Button type='link' onClick={() => setFilter('all')}>
													Xem tất cả công việc
												</Button>
											)}
										</div>
									}
									image={Empty.PRESENTED_IMAGE_SIMPLE}
								/>
							) : (
								<List
									dataSource={getFilteredTodos()}
									renderItem={(todo) => (
										<List.Item
											className={`todo-item ${todo.completed ? 'completed' : ''}`}
											actions={[
												<Button
													type='text'
													icon={<EditOutlined />}
													onClick={() => handleEdit(todo)}
													title='Chỉnh sửa'
												/>,
												<Popconfirm
													title='Bạn có chắc chắn muốn xóa công việc này?'
													onConfirm={() => handleDelete(todo.id)}
													okText='Xóa'
													cancelText='Hủy'
												>
													<Button type='text' danger icon={<DeleteOutlined />} title='Xóa' />
												</Popconfirm>,
											]}
										>
											<List.Item.Meta
												avatar={
													<Checkbox
														checked={todo.completed}
														onChange={() => handleToggleComplete(todo.id)}
														style={{ marginTop: '8px' }}
													/>
												}
												title={
													<Space>
														<Text
															delete={todo.completed}
															strong={!todo.completed}
															style={{
																fontSize: '16px',
																color: todo.completed ? '#8c8c8c' : 'inherit',
															}}
														>
															{todo.title}
														</Text>
														{todo.priority && (
															<Tag color={getPriorityColor(todo.priority)}>
																{todo.priority === 'high' ? 'Cao' : todo.priority === 'medium' ? 'Trung bình' : 'Thấp'}
															</Tag>
														)}
													</Space>
												}
												description={
													<Space direction='vertical' size={4} style={{ width: '100%' }}>
														{todo.description && (
															<Text type='secondary' style={{ display: 'block', marginTop: '4px' }}>
																{todo.description}
															</Text>
														)}
														<Space size='middle' style={{ marginTop: '8px' }}>
															{todo.dueDate && (
																<Tag icon={<CalendarOutlined />} color='blue'>
																	Hạn: {new Date(todo.dueDate).toLocaleDateString('vi-VN')}
																</Tag>
															)}
															<Text type='secondary' style={{ fontSize: '12px' }}>
																<ClockCircleOutlined /> Cập nhật: {formatDate(todo.updatedAt)}
															</Text>
														</Space>
													</Space>
												}
											/>
										</List.Item>
									)}
									pagination={
										getFilteredTodos().length > 5
											? {
													pageSize: 5,
													showSizeChanger: false,
													showTotal: (total) => `Tổng ${total} công việc`,
											  }
											: false
									}
								/>
							)}
						</Card>
					</Col>
				</Row>
			</Card>

			{renderModal()}
		</div>
	);
};

export default TodoList;
