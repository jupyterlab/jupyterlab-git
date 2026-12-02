import os
import sys
import pytest
from unittest.mock import patch
from jupyterlab_git_core.git import Git, _get_execution_lock, execute


@pytest.mark.anyio
async def test_execute_waits_on_index_lock(tmp_path):
    lock_file = tmp_path / ".git/index.lock"
    lock_file.parent.mkdir(parents=True, exist_ok=True)
    lock_file.write_text("")

    git = Git()
    lock = _get_execution_lock()

    async def remove_lock_file(*args):
        assert lock.locked()  # Check that the lock is working
        lock_file.unlink()

    # Remove the lock file instead of sleeping
    with patch("anyio.sleep", side_effect=remove_lock_file) as sleep_mock:
        cmd = ["git", "dummy"]
        await git._Git__execute(cmd, cwd=str(tmp_path))

        assert not lock.locked()
        assert not lock_file.exists()
        assert sleep_mock.call_count == 1


@pytest.mark.skipif(
    not hasattr(os, "getsid"),
    reason="POSIX sessions are not available on Windows",
)
@pytest.mark.anyio
async def test_execute_starts_new_session(tmp_path):
    parent_sid = os.getsid(0)
    code, output, error = await execute(
        [sys.executable, "-c", "import os; print(os.getsid(0))"],
        cwd=str(tmp_path),
    )
    assert code == 0, error
    assert int(output.strip()) != parent_sid


@pytest.mark.anyio
async def test_execute_stdin_gets_eof(tmp_path):
    read_fd, write_fd = os.pipe()
    os.write(write_fd, b"unexpected-stdin\n")
    os.close(write_fd)

    try:
        saved_stdin_fd = os.dup(0)
    except OSError:
        saved_stdin_fd = None

    try:
        os.dup2(read_fd, 0)
        os.close(read_fd)
        read_fd = -1
        code, output, error = await execute(
            [sys.executable, "-c", "import sys; print(repr(sys.stdin.read()))"],
            cwd=str(tmp_path),
        )
    finally:
        if read_fd != -1:
            os.close(read_fd)
        if saved_stdin_fd is not None:
            os.dup2(saved_stdin_fd, 0)
            os.close(saved_stdin_fd)
        else:
            os.close(0)

    assert code == 0, error
    assert output.strip() == "''"
