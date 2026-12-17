import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import Swal from "sweetalert2";
import baseApi from "../redux/api/baseApi";
import { logout } from "../redux/slices/authSlice";

// Confirm, then clear the session and go to sign-in.
// Shared by the sidebar logout button and the header profile menu.
export default function useLogout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return () =>
    Swal.fire({
      text: "Are you sure you want to logout?",
      showCancelButton: true,
      confirmButtonText: "Sure",
      cancelButtonText: "Cancel",
      showConfirmButton: true,
      confirmButtonColor: "#DC2626",
      reverseButtons: true,
    }).then((res) => {
      if (res.isConfirmed) {
        dispatch(logout());
        dispatch(baseApi.util.resetApiState());
        localStorage.removeItem("token");
        sessionStorage.clear();
        navigate("/auth/sign-in");
      }
    });
}
