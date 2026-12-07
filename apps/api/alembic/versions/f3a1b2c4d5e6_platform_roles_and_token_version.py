from alembic import op
import sqlalchemy as sa

revision = 'f3a1b2c4d5e6'
down_revision = 'e0454beb560a'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column('users', sa.Column('platform_role', sa.String(length=32), nullable=False, server_default=''))
    op.add_column('users', sa.Column('token_version', sa.Integer(), nullable=False, server_default='0'))
    op.create_index('ix_users_platform_role', 'users', ['platform_role'])


def downgrade() -> None:
    op.drop_index('ix_users_platform_role', table_name='users')
    op.drop_column('users', 'token_version')
    op.drop_column('users', 'platform_role')
