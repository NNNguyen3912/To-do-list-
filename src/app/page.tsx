import { auth, signIn, signOut } from "@/auth"
import { prisma } from "@/lib/prisma"
import { createTodo, deleteTodo, toggleStatus, registerUser } from "./actions" // Import thêm registerUser
import TodoList from "./ToDoList"

export default async function Home() {
  const session = await auth()

  // === MÀN HÌNH CHƯA ĐĂNG NHẬP (LOGIN / REGISTER) ===
  if (!session?.user) {
    return (
      // Đổi nền thành màu xám nhạt (bg-gray-50), chữ đen (text-gray-900)
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 text-gray-900">
        <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md border border-gray-200">
          <h1 className="text-2xl font-bold mb-6 text-center">Chào mừng trở lại</h1>

          {/* Form Đăng nhập */}
          <div className="mb-8">
            <h2 className="font-semibold mb-3 border-b pb-2">Đăng nhập</h2>
            <form
              action={async (formData) => {
                "use server"
                await signIn("credentials", formData)
              }}
              className="flex flex-col gap-3"
            >
              <input name="email" type="email" placeholder="Email" required className="p-2 border rounded text-black" />
              <input name="password" type="password" placeholder="Mật khẩu" required className="p-2 border rounded text-black" />
              <button className="bg-black text-white py-2 rounded font-bold hover:bg-gray-800 transition">
                Đăng nhập
              </button>
            </form>
          </div>

          {/* Nút Google */}
          <div className="mb-8">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-300"></div>
              <span className="flex-shrink mx-4 text-gray-400 text-sm">Hoặc</span>
              <div className="flex-grow border-t border-gray-300"></div>
            </div>
            <form action={async () => { "use server"; await signIn("google") }}>
              <button className="w-full border border-gray-300 text-gray-700 font-bold py-2 rounded hover:bg-gray-100 transition flex items-center justify-center gap-2">
                <span>Tiếp tục với Google</span>
              </button>
            </form>
          </div>

          {/* Form Đăng ký */}
          <div>
            <h2 className="font-semibold mb-3 border-b pb-2 text-sm text-gray-500">Chưa có tài khoản? Đăng ký ngay</h2>
            <form action={registerUser} className="flex flex-col gap-3">
              <input name="name" type="text" placeholder="Tên hiển thị" required className="p-2 border rounded text-black" />
              <input name="email" type="email" placeholder="Email đăng ký" required className="p-2 border rounded text-black" />
              <input name="password" type="password" placeholder="Mật khẩu mới" required className="p-2 border rounded text-black" />
              <button className="bg-green-600 text-white py-2 rounded font-bold hover:bg-green-700 transition">
                Đăng ký tài khoản
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  // === MÀN HÌNH ĐÃ ĐĂNG NHẬP (DASHBOARD) ===
  const todos = await prisma.todo.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" }
  })

  return (
    // Đổi nền thành xám sáng, chữ đen
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 text-gray-900">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            {/* Nếu không có ảnh (do đăng ký bằng pass), hiện avatar mặc định */}
            {session.user.image ? (
              <img src={session.user.image} alt="Avatar" className="w-10 h-10 rounded-full border" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                {session.user.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-bold">{session.user.name}</p>
              <p className="text-xs text-gray-500">{session.user.email}</p>
            </div>
          </div>
          <form action={async () => { "use server"; await signOut() }}>
            <button className="text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition">
              Đăng xuất
            </button>
          </form>
        </div>

        {/* Form thêm mới */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6 border border-gray-200">
          <h2 className="text-xl font-bold mb-4">Thêm công việc mới</h2>
          <form action={createTodo} className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <label className="block text-sm font-medium text-gray-600 mb-1">Nội dung</label>
              <input 
                name="text" 
                required 
                placeholder="Ví dụ: Nộp báo cáo..." 
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
              />
            </div>
            <div className="w-full md:w-auto">
              <label className="block text-sm font-medium text-gray-600 mb-1">Deadline</label>
              <input 
                type="datetime-local" 
                name="deadline" 
                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
              />
            </div>
            <button className="bg-black text-white font-bold px-6 py-2 rounded-lg hover:bg-gray-800 transition h-[42px] w-full md:w-auto">
              Thêm
            </button>
          </form>
        </div>

        <TodoList 
          initialTodos={todos} 
          onToggle={toggleStatus} 
          onDelete={deleteTodo} 
        />
        
      </div>
    </div>
  )
}