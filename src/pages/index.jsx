"use client";
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Space,
  Layout,
  Divider,
  Spin,
} from "antd";

const { Header, Content } = Layout;

export default function QuizStudents() {
  const [students, setStudents] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [form] = Form.useForm();

  
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/students");
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setStudents(data);
      setFiltered(data);
    } catch (error) {
      console.error(error);
      message.error("Error");
    } finally {
      setLoading(false);
      message.success("Success")
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

 
useEffect(() => {
  const searchBar = students.filter((ff) => 
    ff.name.toLowerCase().includes(search.toLocaleLowerCase())
  )

  setFiltered(searchBar)
},[search,students])



  const handleSubmit = async (values) => {
    setLoading(true);
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/students/${editing.id}` : `/api/students`;

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!res.ok) throw new Error("Failed");

      message.success(editing ? "Student updated!" : "Student added!");
      form.resetFields();
      setModalOpen(false);
      setEditing(null);
      fetchStudents();
    } catch (error) {
      console.error(error);
      message.error("Error saving student!");
    } finally {
      setLoading(false);
      message.success("Success")
    }
  };


  const handleDelete = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/students/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      message.success("Student deleted!");
      fetchStudents();
    } catch (error) {
      console.error(error);
      message.error("Error deleting student!");
    } finally {
      setLoading(false);
      message.success("Success")
    }
  };


  const columns = [
    { title: "Name", dataIndex: "name", key: "name" },
    { title: "Major", dataIndex: "major", key: "major" },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            onClick={() => {
              setEditing(record);
              form.setFieldsValue(record);
              setModalOpen(true);
            }}
          >
            Edit
          </Button>
          <Popconfirm
            title="Delete student?"
            okText="Yes"
            cancelText="No"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger>Delete</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Layout>
      <Header style={{ backgroundColor: "black", color: "white" }}>
        <h1 style={{ fontSize: 30, fontWeight: "bold" }}>ABBYYYYY</h1>
      </Header>

      <Content style={{ padding: "50px", height: "100vh" }}>
        <h2 style={{ fontSize: 20, fontWeight: "500" }}>Students List</h2>
        <Divider />

        <Space style={{ marginBottom: 20 }}>
          <Input
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 200 }}
          />
          <Button
            type="primary"
            onClick={() => {
              form.resetFields();
              setEditing(null);
              setModalOpen(true);
            }}
          >
            + Add Student
          </Button>
        </Space>

        <Spin spinning={loading} tip="Loading...">
          <Table
            dataSource={filtered}
            columns={columns}
            rowKey="id"
            pagination={{ pageSize: 5 }}
          />
        </Spin>

        <Modal
          title={editing ? "Edit Student" : "Add Student"}
          open={modalOpen}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
          onOk={() => form.submit()}
          okText="Save"
        >
          <Form form={form} layout="vertical" onFinish={handleSubmit}>
            <Form.Item
              name="name"
              label="Name"
              rules={[{ required: true, message: "Please enter student name" }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="major"
              label="Major"
              rules={[{ required: true, message: "Please enter student major" }]}
            >
              <Input />
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
}
