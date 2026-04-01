import { useState } from 'react';
import {
  ConfigProvider,
  Layout,
  Typography,
  Input,
  Button,
  List,
  Checkbox,
  Space,
  Modal,
  Form,
  message,
  Empty,
  Tag,
  Popconfirm,
  theme,
  Switch,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  EditOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SunOutlined,
  MoonOutlined,
} from '@ant-design/icons';
import './App.css';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [form] = Form.useForm();

  // Add todo
  const addTodo = () => {
    if (!inputValue.trim()) {
      message.warning('Please enter a task!');
      return;
    }
    const newTodo: Todo = {
      id: Date.now(),
      text: inputValue.trim(),
      completed: false,
      createdAt: new Date(),
    };
    setTodos([newTodo, ...todos]);
    setInputValue('');
    message.success('Task added!');
  };

  // Toggle complete
  const toggleComplete = (id: number) => {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // Delete todo
  const deleteTodo = (id: number) => {
    setTodos(todos.filter((todo) => todo.id !== id));
    message.success('Task deleted!');
  };

  // Open edit modal
  const openEditModal = (todo: Todo) => {
    setEditingTodo(todo);
    form.setFieldsValue({ text: todo.text });
    setIsModalOpen(true);
  };

  // Save edit
  const handleEditSave = () => {
    form.validateFields().then((values) => {
      if (editingTodo) {
        setTodos(
          todos.map((todo) =>
            todo.id === editingTodo.id ? { ...todo, text: values.text } : todo
          )
        );
        message.success('Task updated!');
        setIsModalOpen(false);
        setEditingTodo(null);
        form.resetFields();
      }
    });
  };

  // Stats
  const completedCount = todos.filter((t) => t.completed).length;
  const pendingCount = todos.length - completedCount;

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 8,
        },
        components: {
          Layout: {
            headerBg: isDarkMode ? '#141414' : '#ffffff',
            bodyBg: isDarkMode ? '#000000' : '#f5f5f5',
            footerBg: isDarkMode ? '#141414' : '#ffffff',
          },
        },
      }}
    >
      <Layout style={{ minHeight: '100vh' }}>
        <Header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <Title level={3} style={{ margin: 0, color: '#1677ff' }}>
            ✅ Ant Design Todo
          </Title>
          <Space>
            <Tooltip title={isDarkMode ? 'Light Mode' : 'Dark Mode'}>
              <Switch
                checked={isDarkMode}
                onChange={setIsDarkMode}
                checkedChildren={<MoonOutlined />}
                unCheckedChildren={<SunOutlined />}
              />
            </Tooltip>
          </Space>
        </Header>

        <Content style={{ padding: '24px', maxWidth: 600, margin: '0 auto', width: '100%' }}>
          {/* Stats */}
          <Space style={{ marginBottom: 16 }}>
            <Tag icon={<CheckCircleOutlined />} color="success">
              Completed: {completedCount}
            </Tag>
            <Tag icon={<ClockCircleOutlined />} color="processing">
              Pending: {pendingCount}
            </Tag>
          </Space>

          {/* Add Todo */}
          <Space.Compact style={{ width: '100%', marginBottom: 24 }}>
            <Input
              placeholder="What needs to be done?"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onPressEnter={addTodo}
              size="large"
              allowClear
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={addTodo}
              size="large"
            >
              Add
            </Button>
          </Space.Compact>

          {/* Todo List */}
          {todos.length === 0 ? (
            <Empty
              description="No tasks yet. Add one above!"
              style={{ marginTop: 48 }}
            />
          ) : (
            <List
              dataSource={todos}
              renderItem={(todo) => (
                <List.Item
                  style={{
                    background: isDarkMode ? '#1f1f1f' : '#ffffff',
                    borderRadius: 8,
                    marginBottom: 8,
                    padding: '12px 16px',
                    opacity: todo.completed ? 0.7 : 1,
                  }}
                  actions={[
                    <Tooltip title="Edit" key="edit">
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(todo)}
                      />
                    </Tooltip>,
                    <Popconfirm
                      key="delete"
                      title="Delete this task?"
                      onConfirm={() => deleteTodo(todo.id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <Tooltip title="Delete">
                        <Button type="text" danger icon={<DeleteOutlined />} />
                      </Tooltip>
                    </Popconfirm>,
                  ]}
                >
                  <Space>
                    <Checkbox
                      checked={todo.completed}
                      onChange={() => toggleComplete(todo.id)}
                    />
                    <Text
                      delete={todo.completed}
                      style={{ fontSize: 16 }}
                    >
                      {todo.text}
                    </Text>
                  </Space>
                </List.Item>
              )}
            />
          )}
        </Content>

        <Footer style={{ textAlign: 'center' }}>
          <Text type="secondary">
            Built with React + Ant Design v5 | By TerryMinn
          </Text>
        </Footer>
      </Layout>

      {/* Edit Modal */}
      <Modal
        title="Edit Task"
        open={isModalOpen}
        onOk={handleEditSave}
        onCancel={() => {
          setIsModalOpen(false);
          setEditingTodo(null);
          form.resetFields();
        }}
        okText="Save"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="text"
            label="Task"
            rules={[{ required: true, message: 'Please enter a task!' }]}
          >
            <Input placeholder="Enter task..." />
          </Form.Item>
        </Form>
      </Modal>
    </ConfigProvider>
  );
}

export default App;
